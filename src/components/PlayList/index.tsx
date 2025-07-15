import React, { useContext, useState, useRef, useEffect, ReactElement, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, NativeScrollEvent, NativeSyntheticEvent, ViewToken as RNViewToken, TouchableOpacity, NativeModules, Platform, RefreshControl, Animated, Dimensions } from 'react-native';
import { RecyclerListView, DataProvider, LayoutProvider } from 'recyclerlistview';
import LinearGradient from 'react-native-linear-gradient';
import IconFont from '../../components/IconFont';
import { ThemeContext } from '../../context/themeContext';
import PlayListContext, { PlayItem } from '../../context/PlayListContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import PlayListItem from '../PlayListItem';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';
import { IconMap } from '../../constants/iconMap';
import PlayListRefreshContext from '../../context/playListRefreshContext';
import NativeToast from '../../specs/NativeToast';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import GlobalText from '../GlobalText';
import PullToRefresh2 from '../PulltoRefresh2';

// 添加颜色混合函数
// 解析颜色字符串为RGB对象
const parseColor = (color: string): { r: number, g: number, b: number, a: number } => {
  // 默认值
  let r = 0, g = 0, b = 0, a = 1;
  
  // 处理hex格式: #RGB 或 #RRGGBB
  if (color.startsWith('#')) {
    const hex = color.replace('#', '');
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6) {
      r = parseInt(hex.substring(0, 2), 16);
      g = parseInt(hex.substring(2, 4), 16);
      b = parseInt(hex.substring(4, 6), 16);
    }
  } 
  // 处理rgba格式: rgba(r, g, b, a)
  else if (color.startsWith('rgba')) {
    const values = color.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
    if (values) {
      r = parseInt(values[1], 10);
      g = parseInt(values[2], 10);
      b = parseInt(values[3], 10);
      a = parseFloat(values[4]);
    }
  } 
  // 处理rgb格式: rgb(r, g, b)
  else if (color.startsWith('rgb')) {
    const values = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (values) {
      r = parseInt(values[1], 10);
      g = parseInt(values[2], 10);
      b = parseInt(values[3], 10);
    }
  }
  
  return { r, g, b, a };
};

// 将颜色与黑色半透明混合
const overlayWithBlack = (baseColor: string, opacity: number = 0.2): string => {
  try {
    if (!baseColor) return `rgba(0, 0, 0, ${opacity})`;
    
    const { r, g, b, a } = parseColor(baseColor);
    
    // 应用黑色覆盖（简化计算）
    const newR = Math.round(r * (1 - opacity));
    const newG = Math.round(g * (1 - opacity));
    const newB = Math.round(b * (1 - opacity));
    
    return `rgba(${newR}, ${newG}, ${newB}, ${a})`;
  } catch (error) {
    console.log('颜色混合出错:', error);
    return baseColor; // 出错时返回原始颜色
  }
};

// 定义统一的超时时间
// const LOADING_TIMEOUT = 5000;
// 默认可见项数量（前N个项目不需要额外定位）
const VISIBLE_ITEM_COUNT = 6;
// 列表项固定高度
const ITEM_HEIGHT = xmCarUIShortSpace(128);

// 辅助函数，用于从 mediaId 字符串提取 track_id
const getTrackId = (mediaId: string | undefined): string | null => {
  if (!mediaId) return null;
  // 尝试匹配两种可能的格式：/track?track_id=... 或 /track?album_id=...&track_id=...
  const match = mediaId.match(/track_id=(\d+)/);
  return match ? match[1] : null;
};
// 修改防抖工具函数确保事件持久化


const PlayList = () => {
  // ====== 定时器ref最上方声明 ======
  const fromLoadMoreTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const onLayoutTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // ====== 其它 useRef/useState 声明 ======
  // 获取上下文
  const theme = useContext(ThemeContext);
  const { playList } = useContext(PlayListContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  // const playStatus = useContext(PlayStatusContext);
  // const playerPageInfoCtx = useContext(PlayerPageInfoContext);
  
  // 添加isMounted引用，用于跟踪组件是否挂载
  const isMounted = useRef(true);
  
  const [isPositionVisible, setIsPositionVisible] = useState(true);
  const currentMediaId = pageInfo?.mediaId;
  const currentTrackId = getTrackId(currentMediaId);
  // 添加渐变色状态
  const [gradientColors, setGradientColors] = useState(['transparent', 'rgba(0, 0, 0, 0.5)']);

  // 定位相关状态
  // const [isListReady, setIsListReady] = useState(false);
  const hasScrolledToCurrentItem = useRef(false);
  const isPositioning = useRef(false);
  
  // 添加一个ref标记手动滚动状态
  // const isManualScrolling = useRef(false);
  
  // 所有的状态定义必须在组件顶层，且不能在条件语句中
  const [loadingMore, setLoadingMore] = useState(false);
  // const [isLastItemVisible, setIsLastItemVisible] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  // 添加一个专门用于控制按钮禁用的状态，增加延迟性
  const [isRefreshing, setIsRefreshing] = useState(false);
  // 添加状态变更定时器引用
  const playListRefreshContext = useContext(PlayListRefreshContext);
  // 所有的ref定义
  const listRef = useRef<any>(null);
  const lastScrollY = useRef(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const loadingMoreRef = useRef(false);
  
  // 函数引用，用于避免循环依赖
  const handleLoadMoreRef = useRef<((...args: any[]) => any) | null>(null);
  const handleRefreshRef = useRef<((...args: any[]) => any) | null>(null);
  const isFromLoadMoreRef = useRef(false);

  // 提前进行空数据检查
  // const emptyPlayList = !playList;
  
  // 为不同播放需求添加ref
  const playListRef = useRef(playList);
  const lastOrderChangeTime = useRef(0);

  // const currentMediaIdRef = useRef(currentTrackId);
  const currentTrackIdRef = useRef<string | null>(null);
  // const lastPlayedMediaIdRef = useRef<string | null>(null);
  const isRandomPlayRef = useRef(1); // 是否随机播放模式
  // const isSingleLoopRef = useRef(false); // 是否单曲循环模式
  const lastAscRef = useRef<boolean | null>(null); // 上一次的排序状态
  const currentAscRef = useRef<boolean | null>(null); // 当前的排序状态
  
  const lastPositioningTime = useRef(0);
  
  
  const forceScrollToIndex = useCallback((currentIndex: number,isViewable:boolean = true) => {
    console.log('【forceScrollToIndex调用】', { currentIndex });
    console.log('====== listRef.current', listRef.current);
    // const currentIndex = playListRef?.current?.findIndex(item => item.track_id === currentTrackId) ?? -1;
    if (currentIndex > -1) {
      try {
        // 设置手动滚动标记
        // isManualScrolling.current = true;
        console.log('【接口调用前】scrollToIndex - 当前索引');
        listRef.current.scrollToIndex(currentIndex);
        setIsPositionVisible(isViewable)
        console.log('【接口调用后】scrollToIndex - 当前索引');
      } catch (e) {
        console.log('【接口错误】scrollToIndex失败:', e);
        // 错误时重置标记
        // isManualScrolling.current = false;
      }
    }
   
  }, []);
  

  
  useEffect(() => {
    if (playListRefreshContext?.hasPre === false  && currentTrackIdRef.current) {
      console.log('【已经是第一页了】 1111 playListRefreshContext?.hasPre = ', playListRefreshContext?.hasPre);
      NativeToast.showToast("已经是第一页了")
    }
  },[playListRefreshContext?.hasPre])

  useEffect(() => {
    currentAscRef.current = pageInfo.isAsc;
    lastOrderChangeTime.current = new Date().getTime();
  },[pageInfo.isAsc])
  useEffect(() => {
    if (playListRefreshContext?.hasNext === false && isMounted.current && isFromLoadMoreRef.current) {
      console.log('【已经是最后一页了】 2222 isFromLoadMoreRef.current = ', isFromLoadMoreRef.current);
      NativeToast.showToast("已经是最后一页了")
    }
  },[playListRefreshContext?.hasNext])
  
  useEffect(() => {
    // 组件挂载时设置为true
    isMounted.current = true;
    
    return () => {
      // 组件卸载时设置为false
      isMounted.current = false;
      
      // 清理所有timeouts
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = null;
      }
      if (fromLoadMoreTimeoutRef.current) {
        clearTimeout(fromLoadMoreTimeoutRef.current);
        fromLoadMoreTimeoutRef.current = null;
      }
      if (onLayoutTimeoutRef.current) {
        clearTimeout(onLayoutTimeoutRef.current);
        onLayoutTimeoutRef.current = null;
      }
    };
  }, []);

  // 2. 播放状态初始化和更新 - 监听播放上下文
  useEffect(() => {    
      isRandomPlayRef.current = pageInfo.isRandom
  }, [pageInfo?.isRandom]); // 添加依赖，当播放模式变化时重新计算

  useEffect(() => {
    if (isRefreshing) {
      // 如果刷新状态持续超过10秒，自动重置
      const autoResetTimer = setTimeout(() => {
        console.log('【自动重置】刷新状态持续过长，自动重置');
        setIsRefreshing(false);
      }, 10000);
      
      return () => {
        clearTimeout(autoResetTimer);
      };
    }
  }, [isRefreshing]);
  
  // 在应用前台/后台切换时重置状态
  useEffect(() => {
    // 确保组件挂载后就能隔一段时间检查状态一次
    const checkAndResetTimer = setTimeout(() => {
      if (isRefreshing) {
        console.log('【状态检查】发现异常状态，执行重置');
        setIsRefreshing(false);
      }
    }, 3000);
    
    return () => {
      clearTimeout(checkAndResetTimer);
    };
  }, []);

  

  useEffect(() => { 
    console.log('【useEffect开始-currentTrackId】currentTrackIdRef.current:', currentTrackIdRef.current);
    console.log('【useEffect开始-currentTrackId】currentTrackId:', currentTrackId);
    
    // 获取当前可见的项目索引范围 - 直接使用viewableItems，不进行多余的排序
    const visibleItems = viewableItems || [];
    console.log('【播放ID变化】可见项数量:', visibleItems.length);
    
    // 直接从可见项数组中获取第一个和最后一个项目的索引
    const visibleStartIndex = visibleItems.length > 0 ? visibleItems[0] : 0;
    const visibleEndIndex = visibleItems.length > 0 ? visibleItems[visibleItems.length - 1] : 5;
    
    if (currentTrackIdRef.current !== currentTrackId) {
      console.log('【播放ID变化】currentTrackIdRef.current:', currentTrackIdRef.current, '-> currentTrackId:', currentTrackId);
      if (!currentTrackId) {
        console.log('【播放ID变化】currentTrackId为空，退出');
        return;
      }
      const currentIndex = playListRef.current?.findIndex(item => item.track_id === currentTrackId && currentTrackId !== null);
      const previousIndex = playListRef.current?.findIndex(item => item.track_id === currentTrackIdRef.current && currentTrackIdRef.current !== null);
      currentTrackIdRef.current = currentTrackId;
      console.log('【播放ID变化】当前索引:', currentIndex, '上一个索引:', previousIndex);
      
      if (currentIndex === -1 || previousIndex === -1 || previousIndex === undefined || currentIndex === undefined) {
        console.log('【播放ID变化】索引无效，退出');
        return;
      }
      
      console.log('【播放ID变化】可见范围:', visibleStartIndex, '-', visibleEndIndex);

      if (visibleItems.length < 2) {
        console.log('【播放ID变化】可见项太少，退出');
        return;
      }
      // 主动检查当前播放项是否在可视范围内
      console.log('【播放ID变化】开始检查当前项是否可见');
      const actuallyVisible = currentIndex >= visibleStartIndex && currentIndex <= visibleEndIndex;
      console.log('【播放ID变化】当前项是否可见:', actuallyVisible);
      
      // 规则1: 当新的mediaId在可视范围内并且不是可见列表的最后一项或倒数第二项时，不需要定位
      if (actuallyVisible) {
        console.log('【播放ID变化】当前项可见，无需定位');
        return;
      }

      console.log('【播放ID变化】随机播放模式:', isRandomPlayRef.current);
      if (isRandomPlayRef.current === 2) {
        console.log('【播放ID变化】随机播放模式下执行定位，目标索引:', currentIndex);
        forceScrollToIndex(currentIndex);
        return;
      }

      console.log('【播放ID变化】检查是否顺序播放上一首:', previousIndex === currentIndex + 1);
      if (previousIndex === currentIndex + 1) {
        console.log('【播放ID变化】顺序播放上一首，直接定位到当前索引:', currentIndex);
        forceScrollToIndex(currentIndex);
        return
      }

      console.log('【播放ID变化】检查是否顺序播放下一首:', previousIndex + 1 === currentIndex);
      if (previousIndex + 1 === currentIndex) {
        console.log('【播放ID变化】顺序播放下一首，直接定位到当前索引:', currentIndex);
        forceScrollToIndex(currentIndex);
        return
      }
      console.log('【播放ID变化】检查是否最后一项切换到下一首:', currentIndex >= visibleEndIndex);
      if (currentIndex >= visibleEndIndex) {
        const index = visibleStartIndex+1;
        console.log('【播放ID变化】最后一项切换到下一首，定位到起始可见项+1:', index);
        forceScrollToIndex(index);
        return
      }
      
      console.log('【播放ID变化】更新currentTrackIdRef');
    }
  }, [currentTrackId]);

  useEffect(() => {
    console.log('【useEffect开始-playList】playListRef.current:', playListRef.current?.length);
    console.log('【useEffect开始-playList】playList:', playList?.length);
    
    // 获取当前可见的项目索引范围
    const visibleItems = viewableItems || [];
    
    // 从可见项数组中获取索引范围
    const visibleStartIndex = visibleItems.length > 0 ? visibleItems[0] : 0;
    const visibleEndIndex = visibleItems.length > 0 ? visibleItems[visibleItems.length - 1] : 5;

    if (playList) {
      setDataProvider(prev => prev.cloneWithRows(playList));
    }
    if (playListRef.current !== playList) {
      console.log('【播放列表变化】列表已更新');
      const currentIndex = playList?.findIndex(item => item.track_id === currentTrackIdRef.current);
      console.log('【播放列表变化】当前索引:', currentIndex);
      if (currentIndex === -1 || currentIndex === undefined) {
        console.log('【播放列表变化】未找到当前项，退出');
        return;
      }
      
      // 计算新增项目数
      const count = (playList?.length || 0) - (playListRef.current?.length || 0);
      console.log('【播放列表变化】新增项目数:', count);
      
      // 记录刷新前的滚动位置
      const currentScrollPos = lastScrollY.current;
      
      // 更新引用
      playListRef.current = playList;
      console.log('【播放列表变化】检查当前项是否可见');
      const isVisible = currentIndex >= visibleStartIndex && currentIndex <= visibleEndIndex;
      console.log('【播放列表变化】当前项是否可见:', isVisible);
      if (isVisible) {
        console.log('【随机播放】当前播放项已在可见范围内，无需定位');
        return;
      }
      
      if (isRefreshing) {
        // 首先更新数据
        if (playList) {
          
          // 如果有新增项目，需要调整滚动位置
          if (count > 0 && listRef.current && currentScrollPos >= 0) {
            // 计算新增项目的总高度
            const offsetAdjustment = count * ITEM_HEIGHT; 
            
            console.log('【下拉刷新】滚动位置调整:', {
              currentPos: currentScrollPos,
              adjustment: offsetAdjustment,
              newPos: currentScrollPos + offsetAdjustment
            });
            
            // 使用requestAnimationFrame确保在下一帧执行，等数据更新完成
            requestAnimationFrame(() => {
              try {
                // PullToRefresh2 没有scrollToOffset方法，直接使用备用方案
                console.log('【下拉刷新】使用备用方案forceScrollToIndex');
                forceScrollToIndex(count, isVisible);
              } catch (e2) {
                console.error('【下拉刷新】备用滚动方案也失败:', e2);
              }
            });
          }
        }
        
        setIsRefreshing(false);
        return;
      } 
      
      
      console.log('【播放列表变化】排序状态:', '当前:', currentAscRef.current, '上一次:', lastAscRef.current);
      if (currentAscRef.current !== lastAscRef.current) {
        console.log('【播放列表变化】排序已变化，定位到当前索引:', currentIndex);
        forceScrollToIndex(currentIndex);
        lastAscRef.current = currentAscRef.current
        return;
      }
      console.log('【播放列表变化】随机播放模式:', isRandomPlayRef.current);
      //todo: 随机播放模式下，列表更新后，定位按钮逻辑会有问题
      if (isRandomPlayRef.current === 2 && currentTrackIdRef.current) {
        console.log('【播放列表变化】随机播放模式下列表更新，定位到当前索引:', currentIndex);
        forceScrollToIndex(currentIndex);
        return;
      }
      console.log('【播放列表变化】更新playListRef');
    }
  }, [playList]);

  

  // 修改handleScroll函数实现，确保nativeEvent不会为null
  const handleScroll = useCallback((rawEvent: any) => {
    const event = {
      nativeEvent: {
        contentOffset: { y: rawEvent.nativeEvent.contentOffset.y },
        contentSize: { height: rawEvent.nativeEvent.contentSize.height, width: rawEvent.nativeEvent.contentSize.width },
        layoutMeasurement: { height: rawEvent.nativeEvent.layoutMeasurement.height, width: rawEvent.nativeEvent.layoutMeasurement.width }
      }
    } as NativeSyntheticEvent<NativeScrollEvent>;
    
    // 立即保存需要的值，避免后续访问已回收的事件对象
    if (event && event.nativeEvent) {
      const currentY = event.nativeEvent.contentOffset.y;
      // 只要有滚动事件，立即设置为滚动状态
      if (!isScrolling) {
        setIsScrolling(true);
      }
      
      // 清除之前的定时器
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = null;
      }
      
      // 延长滚动状态持续时间
      scrollTimeoutRef.current = setTimeout(() => {
        setIsScrolling(false);
        scrollTimeoutRef.current = null;
      }, 300); // 延长至300ms
      

      
      // 保存必要的值到当前状态，避免在防抖函数中访问已回收的事件对象
      lastScrollY.current = currentY;
    } else {
      console.log('【滚动】警告: 收到无效的滚动事件');
    }
  }, [ isScrolling, isRefreshing, loadingMore]);

  // 上拉加载更多处理函数
  const handleLoadMore = useCallback(async () => {
    // console.log('【调试日志】handleLoadMore被调用', {
    //   loadingMore: loadingMoreRef.current,
    //   hasNext: playListRefreshContext?.hasNext,
    //   isPositioning: isPositioning.current,
    //   currentPositioningType: currentPositioningType.current,
    //   lastPositioningTime: new Date().getTime() - lastPositioningTime.current,
    //   stackTrace: new Error().stack
    // });
    
    if (loadingMoreRef.current) {
      return;
    }
    
    // 判断是否已经是最后一页
    if (playListRefreshContext?.hasNext === false) {
      console.log('【上拉加载】已经是最后一页，退出');
      console.log('【已经是最后一页了】 1111');
      NativeToast.showToast("已经是最后一页了");
      return;
    }
    
    console.log('【调试日志】handleLoadMore开始执行加载操作');
    
    try {
      loadingMoreRef.current = true;
      setLoadingMore(true);
      isFromLoadMoreRef.current = true;
      // 锁定第一个可见项，防止加载过程中更新
      
      // 记录当前第一个可见项
      // if (firstVisibleMediaIdRef.current && playList) {
      //   const firstVisibleItem = playList.find(item => item.mediaId === firstVisibleMediaIdRef.current);
        
      //   // 标记需要定位到第一个可见项
      //   // shouldLocateToFirstVisibleItem.current = true;
      // }
      
      // 调用加载API
      await NativeRNAudioPlayer.refreshList(true);
      // 用ref保存timeout
      fromLoadMoreTimeoutRef.current = setTimeout(() => {
        isFromLoadMoreRef.current = false;
      }, 1000);
      // 数据返回后立即重置状态
      loadingMoreRef.current = false;
      setLoadingMore(false);
      // 解锁第一个可见项
      
      // 如果当前播放项是最后一个，强制设置为可见
      if (playList && currentMediaId) {
        // const currentTrackId = getTrackId(currentMediaId);
        const currentIndex = playList.findIndex(item => item.radio_id ? item.mediaId === currentMediaId : item.track_id === currentTrackId && currentTrackId !== null);
        if (currentIndex === playList.length - 1) {
          // 不需要设置visible状态，只需确保hasScrolledToCurrentItem标记正确
          hasScrolledToCurrentItem.current = true;
        }
      }
    } catch (error) {
      loadingMoreRef.current = false;
      setLoadingMore(false);
      // 解锁第一个可见项
      // 重置标记
      // shouldLocateToFirstVisibleItem.current = false;
    }
  }, [playList, currentMediaId]);


  // 修改handleRefresh函数，确保在刷新完成后正确回弹
  const handleRefresh = useCallback(async () => {
    // 防止重复触发刷新
    if (isRefreshing) {
      return;
    }
    
    // 判断是否已经是第一页
    if (playListRefreshContext?.hasPre === false) {
      console.log('【下拉刷新】已经是第一页，退出');
      NativeToast.showToast("已经是第一页了");
      return;
    }
    
    
    // lastRefreshTimeRef.current = Date.now();
    setIsRefreshing(true);
    console.log('【下拉刷新】调用刷新API: NativeModules.RNAudioPlayer.refreshList(false)');
    try {
      await NativeRNAudioPlayer.refreshList(false);
      console.log('【下拉刷新】刷新API调用成功');
    } catch (apiError) {
      console.error('【下拉刷新】刷新API调用失败:', apiError);
      setIsRefreshing(false);
      // 尽管API可能失败，继续执行以重置状态
    }  
  }, [isRefreshing]);

  // 更新handleRefresh引用
  useEffect(() => {
    handleRefreshRef.current = handleRefresh;
    console.log('【播放列表】更新handleRefreshRef引用');
  }, [handleRefresh]);
  
  // 屏幕尺寸
  const { width: screenWidth } = Dimensions.get('window');
  const itemWidth = screenWidth * 0.27;


  // RecyclerListView配置
  const [dataProvider, setDataProvider] = useState(
    new DataProvider((r1, r2) => {
      return r1.mediaId !== r2.mediaId || r1.orderNum !== r2.orderNum;
    })
  );

  const layoutProvider = useRef(
    new LayoutProvider(
      index => 0, // 只有一种类型的项目
      (type, dim) => {
        dim.width = itemWidth;
        dim.height = ITEM_HEIGHT;
      }
    )
  ).current;

  // 更新DataProvider当播放列表变化时

  // 修改renderItem，使用memo包装防止不必要的重渲染
  const rowRenderer = useCallback((type: any, item: PlayItem, index: number) => {
    return <PlayListItem 
      key={`${item.mediaId}-${item.orderNum}`} 
      item={item} 
      currentMediaId={currentMediaId || ''} 
      currentTrackId={currentTrackId}
    />;
  }, [currentMediaId, currentTrackId]);

  // 修改handleViewableItemsChanged函数，适配RecyclerListView
  const handleViewableItemsChanged = useCallback(
    (allVisibleIndices: number[]) => {
      // 如果是手动滚动中，不更新isPositionVisible状态
      // if (isManualScrolling.current) {
      //   console.log('【播放ID变化】跳过可见性更新，因为正在手动滚动');
      //   return;
      // }
      
      // 跳过空播放列表
      console.log('【播放ID变化】viewableItems');
      if (!playList) return;
      
      // 获取当前项的索引
      const currentIndex = playList.findIndex(item => item.radio_id ? item.mediaId === currentMediaId : item.track_id === currentTrackIdRef.current) ?? -1;
      console.log('【播放ID变化】当前索引:', currentIndex);
      const visibleItems = allVisibleIndices || [];
      console.log('【播放ID变化】可见项数量:', visibleItems.length);
      
      // 获取可见范围
      const visibleStartIndex = visibleItems.length > 0 ? Math.min(...visibleItems) : 0;
      console.log('【播放ID变化】可见项开始索引:', visibleStartIndex);
      const visibleEndIndex = visibleItems.length > 0 ? Math.max(...visibleItems) : 5;
      console.log('【播放ID变化】可见项结束索引:', visibleEndIndex);
      
      if (visibleStartIndex === null || visibleEndIndex === null) {
        setIsPositionVisible(false);
        return;
      }
      // 检查当前项是否在可见项列表中
      const isVisible = currentIndex >= visibleStartIndex && currentIndex <= visibleEndIndex;
      console.log('【播放ID变化】当前项是否可见:', isVisible);
      setIsPositionVisible(isVisible);
  }, [playList, currentMediaId]);

  // 添加viewableItems的state定义
  const [viewableItems, setViewableItems] = useState<number[]>([]);

  // 渲染底部加载更多指示器
  const renderFooter = useCallback((): ReactElement => {
    // const shouldShowLoading = loadingMore && !canRefresh;

    // if (!shouldShowLoading) {
    //   const isNearEnd = playList && playList.length > 10;
    //   // 没有加载时显示可点击的"加载更多"按钮
    //   if (isNearEnd && isLastItemVisible) {
    //     return (
    //       <TouchableOpacity 
    //         style={[styles.loadingFooter, { 
    //           height: xmCarUIShortSpace(60), 
    //           paddingVertical: xmCarUIShortSpace(8),
    //           backgroundColor: 'transparent'
    //         }]}
    //         activeOpacity={0.6}
    //         disabled={loadingMore}
    //         onPress={() => {
    //           if (!loadingMore) {
    //             if (handleLoadMoreRef.current) {
    //               handleLoadMoreRef.current();
    //             }
    //           }
    //         }}
    //       >
    //         <GlobalText style={[styles.loadingText, { 
    //           fontSize: xmCarUIShortFont(14), 
    //           marginLeft: xmCarUIShortSpace(8), 
    //           color: theme.textColor 
    //         }]}>
    //           加载更多
    //         </GlobalText>
    //       </TouchableOpacity>
    //     );
    //   }
    //   return <View />; // 返回空View而不是null
    // }

    return (
      <View style={[styles.loadingFooter, { height: xmCarUIShortSpace(60), paddingVertical: xmCarUIShortSpace(8) }]}>
        <ActivityIndicator size="small" color={theme.textColor} />
        <GlobalText style={[styles.loadingText, { fontSize: xmCarUIShortFont(14), marginLeft: xmCarUIShortSpace(8), color: theme.textColor }]}>
          正在加载下一页...
        </GlobalText>
      </View>
    );
  }, [theme.textColor]);

  // 更新所有函数引用
  useEffect(() => {
    handleLoadMoreRef.current = handleLoadMore;
  }, [handleLoadMore]);
  
  // 添加计算渐变色的useEffect
  useEffect(() => {
    if (!pageInfo) {
      setGradientColors(['transparent', 'rgba(0, 0, 0, 0.5)']);
      return;
    }
    
    const baseColor = pageInfo.spatialdominantColor || 'rgba(0, 0, 0, 0.5)';
    const overlayedColor = overlayWithBlack(baseColor, 0.2);
    console.log('计算渐变颜色，基础颜色:', baseColor, '覆盖后:', overlayedColor);
    
    setGradientColors(['transparent', overlayedColor]);
  }, [pageInfo]);

  // 恢复原始emptyPlayList检查
  // if (!playList) {
  //   return null;
  // }

  // 渲染时也打印状态
  console.log('【播放列表】渲染:', {
    hasScrolled: hasScrolledToCurrentItem.current,
    isCurrentItemVisible: !isPositionVisible,
  });

  // 渲染完整的播放列表
  return (
    <View 
      style={[styles.container, { backgroundColor: 'transparent' }]}
    >
      <View style={styles.listContainer}>

        
        {/* 替换PullToRefresh组件为Animated.View */}
        <PullToRefresh2
            ref={listRef}
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            HeaderComponent={() => <View style={{height: xmCarUIShortSpace(5), width: '100%'}}></View>}
            headerHeight={xmCarUIShortSpace(5)}
            refreshTriggerHeight={xmCarUIShortSpace(5)}
            refreshingHoldHeight={xmCarUIShortSpace(5)}
          >
        <RecyclerListView
              dataProvider={dataProvider}
              layoutProvider={layoutProvider}
              rowRenderer={rowRenderer}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              renderAheadOffset={xmCarUIShortSpace(1000)}
              onEndReached={() => {
                const now = new Date().getTime();
                console.log('【onEndReached触发】', {
                  isPositioning: isPositioning.current,
                  lastPositioningTime: now - lastPositioningTime.current,
                  lastOrderChangeTime: now - lastOrderChangeTime.current,
                  playListLength: playList?.length
                });
                if (
                  isPositioning.current || 
                  (now - lastPositioningTime.current < 1000)
                ) {
                  return;
                }
                if (now - lastOrderChangeTime.current < 1000) {
                  return;
                }

                // if (isManualScrolling.current) {
                //   return;
                // }

                handleLoadMore();
              }}
              onEndReachedThreshold={0.2}
              renderFooter={() => loadingMore ? renderFooter() : null}
              onVisibleIndicesChanged={(indices) => {
                const result = indices.length === 7 ? indices.slice(1, 6) : indices;
                setViewableItems(result);
                handleViewableItemsChanged(result);
              }}
              canChangeSize={true}
              isHorizontal={false}
              extendedState={{ currentMediaId }}
              onLayout={(event: any) => {
                console.log(`【onLayout】RecyclerListView布局事件触发，尺寸:`, 
                  event.nativeEvent.layout.width, 
                  event.nativeEvent.layout.height,
                  `列表项数:`, playList?.length || 0
                );
                
                // 记录当前状态
                console.log(`【onLayout】当前状态:`, {
                  hasScrolled: hasScrolledToCurrentItem.current,
                  isPositioning: isPositioning.current,
                  mediaId: currentMediaId ? currentTrackId : null,
                  listLength: playList?.length || 0
                });
                
                // 布局完成后延迟执行强制定位
                if (!hasScrolledToCurrentItem.current && playList && playList.length > 0 && currentMediaId) {
                  // 判断当前播放的item是否是在前VISIBLE_ITEM_COUNT个
                  playListRef.current = playList;
                  const currentIndex = playList.findIndex(item => item.radio_id ? item.mediaId === currentMediaId : item.track_id === currentTrackId) ?? -1;
                  if (currentIndex) {
                    currentTrackIdRef.current = currentTrackId;
                    // 如果当前播放项在前VISIBLE_ITEM_COUNT个，就不需要定位
                    if (currentIndex >= 0 && currentIndex < VISIBLE_ITEM_COUNT) {
                      console.log(`【onLayout】当前播放项在前${VISIBLE_ITEM_COUNT}个，无需定位，索引:`, currentIndex);
                      hasScrolledToCurrentItem.current = true;
                      return;
                    }
                    
                    // 当前播放项不在前VISIBLE_ITEM_COUNT个，需要定位
                    console.log(`【onLayout】当前播放项不在前${VISIBLE_ITEM_COUNT}个，准备定位，索引:`, currentIndex);
                  }
                  
                  // 重置定位状态
                  isPositioning.current = false;
                 
                  // 延迟执行定位，确保UI已渲染完成
                  onLayoutTimeoutRef.current = setTimeout(() => {
                    if (!hasScrolledToCurrentItem.current && isMounted.current) {
                      forceScrollToIndex(currentIndex)
                    }
                  }, 100);
                }
              }}
            />
          </PullToRefresh2>
          {/* 替换BigList为RecyclerListView */}
          
        
        
        {/* 内置定位按钮 */}
        {!isPositionVisible && (
          <View style={styles.locateButtonContainer} pointerEvents="box-none">
            <TouchableOpacity
              style={[
                styles.locateButton,
                isScrolling && { opacity: 0.5 } // 使用scrollingState代替isScrolling，提供更长的禁用时间
              ]}
              onPress={() => {
                // 添加额外的检查，确保滚动时不触发
                if (isScrolling) {
                  console.log('【定位按钮】滚动中，忽略点击');
                  return;
                }
                const currentIndex = playListRef?.current?.findIndex(item => item.radio_id ? item.mediaId === currentMediaId : item.track_id === currentTrackIdRef.current && currentTrackIdRef.current !== null) ?? -1;
                console.log('【定位按钮】当前索引:', currentIndex);
                forceScrollToIndex(currentIndex)
              }}
              activeOpacity={1}
              disabled={isScrolling} // 使用scrollingState代替isScrolling
            >
              <IconFont 
                iconName={IconMap.aim}
                style={styles.locateButtonIcon}
              />
            </TouchableOpacity>
          </View>
        )}
        
        <LinearGradient
            colors={gradientColors}
            style={[styles.gradient, { height: xmCarUIShortSpace(100) }]}
            start={{x: 0, y: 0}}
            end={{x: 0, y: 1}}
            pointerEvents="none"
          />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flex: 1,
    marginBottom: xmCarUIShortSpace(1),
    overflow: 'hidden'
  },
  listContainer: {
    flex: 1,
  },
  loadingFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1
  },
  contentContainer: {
    paddingTop: xmCarUIShortSpace(60),
  },
  refreshHeader: {
    height: xmCarUIShortSpace(60),
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 15
  },
  refreshIcon: {
    marginRight: 8,
    fontSize: xmCarUIShortFont(18),
    color: '#FFFFFF',
  },
  refreshText: {
    fontSize: xmCarUIShortFont(16),
    color: '#FFFFFF',
  },
  locateButtonContainer: {
    position: 'absolute',
    right: xmCarUIShortSpace(50),
    bottom: xmCarUIShortSpace(200),
    zIndex: 999
  },
  locateButton: {
    width: xmCarUIShortSpace(80),
    height: xmCarUIShortSpace(80),
    borderRadius: xmCarUIShortSpace(40),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  locateButtonIcon: {
    color: '#FFFFFF',
    fontSize: xmCarUIShortFont(40)
  }
});

export default PlayList; 