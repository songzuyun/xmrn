import React, { useContext, useState, useRef, useEffect, ReactElement, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, NativeScrollEvent, NativeSyntheticEvent, ViewToken as RNViewToken, TouchableOpacity, NativeModules, Platform, RefreshControl, Animated } from 'react-native';
import BigList from 'react-native-big-list';
import LinearGradient from 'react-native-linear-gradient';
import IconFont from '../../components/IconFont';
import { ThemeContext } from '../../context/themeContext';
import PlayListContext, { PlayItem, PlayListOperationType } from '../../context/PlayListContext';
import PlayStatusContext from '../../context/playStatusContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import PlayListItem from '../PlayListItem';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';
import { IconMap } from '../../constants/iconMap';
import PlayListRefreshContext from '../../context/playListRefreshContext';
import NativeToast from '../../specs/NativeToast';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import GlobalText from '../GlobalText';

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

// 扩展ViewToken类型，添加percentVisible属性
interface ExtendedViewToken extends RNViewToken {
  percentVisible?: number;
  item: any;
}

// // 定义统一的超时时间
// const LOADING_TIMEOUT = 5000;
// 默认可见项数量（前N个项目不需要额外定位）
const VISIBLE_ITEM_COUNT = 6;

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
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const manualScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const debounce = useCallback((func: Function, wait: number) => {
    return (...args: any[]) => {
      // 处理React合成事件
      if (args[0] && args[0].persist && args[0].nativeEvent) {
        args[0].persist(); // 防止React回收事件对象
      }
      
      if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
      debounceTimeoutRef.current = setTimeout(() => {
        func(...args);
        debounceTimeoutRef.current = null;
      }, wait);
    };
  }, []);
  // ====== 其它 useRef/useState 声明 ======
  // 获取上下文
  const theme = useContext(ThemeContext);
  const { playList } = useContext(PlayListContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  // const playStatus = useContext(PlayStatusContext);
  // const playerPageInfoCtx = useContext(PlayerPageInfoContext);
  
  // 添加isMounted引用，用于跟踪组件是否挂载
  const isMounted = useRef(true);
  
  // 添加动画相关状态
  const [refreshHeaderHeight] = useState(xmCarUIShortSpace(60));
  const pullDownAnim = useRef(new Animated.Value(0)).current;
  const [isPositionVisible, setIsPositionVisible] = useState(true);
  const currentMediaId = pageInfo?.mediaId;
  const currentTrackId = getTrackId(currentMediaId);
  const refreshLockTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // 添加渐变色状态
  const [gradientColors, setGradientColors] = useState(['transparent', 'rgba(0, 0, 0, 0.5)']);

  // 定位相关状态
  // const [isListReady, setIsListReady] = useState(false);
  const hasScrolledToCurrentItem = useRef(false);
  const isPositioning = useRef(false);
  
  // 添加一个ref标记手动滚动状态
  const isManualScrolling = useRef(false);
  
  // 所有的状态定义必须在组件顶层，且不能在条件语句中
  const [loadingMore, setLoadingMore] = useState(false);
  const [canRefresh, setCanRefresh] = useState(false);
  // const [isLastItemVisible, setIsLastItemVisible] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  // 添加一个专门用于控制按钮禁用的状态，增加延迟性
  const [scrollingState, setScrollingState] = useState(false);
  const [showRefreshHeader, setShowRefreshHeader] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [canTriggerRefresh, setCanTriggerRefresh] = useState(false);
  // 添加状态变更定时器引用
  const scrollingStateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // const [isViewRendered, setIsViewRendered] = useState(false);
  // 添加刷新锁定状态
  const [isRefreshLocked, setIsRefreshLocked] = useState(false);
  
  // const initialLayoutCompleted = useRef(false);
  const playListRefreshContext = useContext(PlayListRefreshContext);
  // 所有的ref定义
  const listRef = useRef<any>(null);
  // const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null); // 添加刷新专用的超时引用
  // const lastRefreshTimeRef = useRef<number>(0); // 添加最后刷新时间引用
  const lastScrollY = useRef(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const positioningTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const positioningResetTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // const firstVisibleMediaIdRef = useRef<string | null>(null);
  const isLockingFirstVisibleMediaId = useRef<boolean>(false);
  const loadingMoreRef = useRef(false);
  const pullMoveY = useRef(0);
  const userHasScrolled = useRef(false);
  const requireManualRefresh = useRef(true);
  // const didInitialRender = useRef(false);
  // const hasRefreshedOnce = useRef(false);
  // const shouldLocateToFirstVisibleItem = useRef(false);
  // const positioningStartTimeRef = useRef<number | null>(null);
  const isRefreshingRef = useRef(false); // 添加刷新状态引用，方便在异步操作中使用
  // 添加标记，用于跟踪是否需要在播放列表更新后执行顺序变化定位
  // const pendingOrderChangePositioning = useRef(false);
  // const oldTrackIdForOrderChange = useRef<string | null>(null);
  
  // 函数引用，用于避免循环依赖
  const handleLoadMoreRef = useRef<((...args: any[]) => any) | null>(null);
  const handleRefreshRef = useRef<((...args: any[]) => any) | null>(null);
  const handleScrollRef = useRef<((...args: any[]) => any) | null>(null);
  // const scrollToCurrentItemRef = useRef<(() => void) | null>(null);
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
  // 添加一个ref用于控制初次进入应用时的定位，避免多次定位
  // const hasExecutedInitialPositioning = useRef(false);
  
  // 添加一个ref用于追踪顺序变化是否已触发定位
  // const hasExecutedOrderChangePositioning = useRef(false);
  // const playListUpdateTimeRef = useRef(0);
  
  // // 定义定位类型枚举
  // enum PositioningType {
  //   INITIAL = 'initial',           // 初始定位
  //   ORDER_CHANGE = 'orderChange',  // 顺序变化定位
  //   MEDIA_CHANGE = 'mediaChange',  // 媒体ID变化定位
  //   MANUAL = 'manual'              // 手动按钮定位
  // }
  
  // 当前正在执行的定位类型
  // const currentPositioningType = useRef<PositioningType | null>(null);
  // 最后执行定位的时间
  const lastPositioningTime = useRef(0);
  
  // 辅助函数，检查是否真的需要执行定位
  // const shouldExecutePositioning = useCallback((fromSource: PositioningType) => {
  //   const now = new Date().getTime();
  //   const timeSinceLastPositioning = now - lastPositioningTime.current;
    
  //   // 如果有正在执行的定位操作，且时间间隔小于500ms，避免交叉
  //   if (currentPositioningType.current !== null && timeSinceLastPositioning < 500) {
  //     // 允许手动定位覆盖其他定位类型
  //     if (fromSource !== PositioningType.MANUAL) {
  //       return false;
  //     }
  //   }
    
  //   // 获取当前播放曲目的orderNum以及可见范围
  //   const getOrderNum = () => {
  //     if (!currentMediaId || !playList) return null;
  //     if (!currentTrackId) return null;
      
  //     const currentIndex = playList.findIndex(item => item.track_id === currentTrackId);
  //     return currentIndex >= 0 ? playList[currentIndex].orderNum : null;
  //   };
    
  //   // 判断当前orderNum是否超出了可见范围
  //   const isOrderNumOutOfVisibleRange = () => {
  //     const currentOrderNum = getOrderNum();
  //     // 假设可见的最后一项是orderNum=5
  //     return currentOrderNum !== null && Number(currentOrderNum) > 5;
  //   };
    
  //   // 如果当前项已在可视范围内且不是初始化、顺序变化、手动定位或orderNum超出可见范围，跳过定位
  //   if (
  //       checkIsCurrentItemVisible() && // 使用函数替代状态 
  //       fromSource !== PositioningType.INITIAL && 
  //       fromSource !== PositioningType.ORDER_CHANGE &&
  //       fromSource !== PositioningType.MANUAL &&
  //       !isOrderNumOutOfVisibleRange()) {
  //     return false;
  //   }
    
  //   if (isPositioning.current) {
  //     return false;
  //   }
    
  //   // 记录当前定位类型和时间
  //   currentPositioningType.current = fromSource;
  //   lastPositioningTime.current = now;
    
  //   return true;
  // }, [hasScrolledToCurrentItem, currentMediaId, playList]);
  
    // 添加一个函数定位到指定索引
    // const forceScrollToCustomIndex = useCallback((targetIndex: number, fromSource: PositioningType = PositioningType.ORDER_CHANGE) => {
    //   // 检查是否应该执行定位
    //   if (!shouldExecutePositioning(fromSource)) {
    //     return;
    //   }
      
    //   if (!playList || targetIndex < 0 || targetIndex >= playList.length) {
    //     console.log('【强制定位】无效的目标索引，无法定位:', targetIndex, '列表长度:', playList?.length);
    //     currentPositioningType.current = null;
    //     return;
    //   }
  
    //   if (!listRef.current) {
    //     console.log('【强制定位】列表引用不可用，无法定位');
    //     currentPositioningType.current = null;
    //     return;
    //   }
  
    //   try {
    //     // 重置相关状态
    //     isPositioning.current = false;
        
    //     // 清除可能存在的定时器
    //     if (positioningResetTimeoutRef.current) {
    //       clearTimeout(positioningResetTimeoutRef.current);
    //       positioningResetTimeoutRef.current = null;
    //     }
        
    //     if (positioningTimeoutRef.current) {
    //       clearTimeout(positioningTimeoutRef.current);
    //       positioningTimeoutRef.current = null;
    //     }
        
    //     // 设置为正在定位状态
    //     isPositioning.current = true;
    //     // positioningStartTimeRef.current = new Date().getTime();
        
    //     console.log('【强制定位】执行强制定位到指定索引:', targetIndex, '定位类型:', fromSource);
        
    //     // 标准定位流程: 尝试三种不同的定位方法，确保至少一种生效
        
    //     // 方法1: 使用scrollToOffset直接定位到精确位置
    //     try {
    //       const itemHeight = xmCarUIShortSpace(128); // item高度
    //       const offset = targetIndex * itemHeight;
    //       console.log('【强制定位】方法1: 直接滚动到偏移量:', offset);
    //       listRef.current.scrollToOffset({
    //         offset,
    //         animated: true
    //       });
    //     } catch (e) {
    //       console.log('【强制定位】方法1失败:', e);
    //     }
        
    //     // 短暂延迟后尝试方法2
    //     setTimeout(() => {
    //       try {
    //         // 方法2: 使用标准scrollToIndex且确保在可视区域
    //         console.log('【强制定位】方法2: 滚动到索引:', targetIndex);
    //         listRef.current?.scrollToIndex({
    //           index: targetIndex,
    //           animated: true,
    //           viewPosition: 0.3 // 尝试滚动到顶部附近位置
    //         });
    //       } catch (e) {
    //         console.log('【强制定位】方法2失败:', e);
    //       }
          
    //       // 再次延迟尝试方法3
    //       setTimeout(() => {
    //         try {
    //           // 方法3: 再次尝试定位，这次设置为居中
    //           console.log('【强制定位】方法3: 居中定位到索引:', targetIndex);
    //           listRef.current?.scrollToIndex({
    //             index: targetIndex,
    //             animated: true,
    //             viewPosition: 0.5 // 居中位置
    //           });
              
    //           // 定位完成，标记状态
    //           console.log('【强制定位】定位操作完成，重置状态标志');
    //           setTimeout(() => {
    //             hasScrolledToCurrentItem.current = true;
    //             isPositioning.current = false;
    //             currentPositioningType.current = null;
    //           }, 300);
    //         } catch (e) {
    //           console.log('【强制定位】方法3失败:', e);
    //           // 即使方法3失败也重置定位状态
    //           isPositioning.current = false;
    //           currentPositioningType.current = null;
    //         }
    //       }, 300);
    //     }, 100);
        
    //     // 安全保障：设置超时自动重置定位状态
    //     positioningResetTimeoutRef.current = setTimeout(() => {
    //       if (isPositioning.current) {
    //         isPositioning.current = false;
    //         currentPositioningType.current = null;
    //       }
    //     }, 3000);
        
    //   } catch (error) {
    //     console.error('【强制定位】执行过程中发生错误:', error);
    //     // 确保出错时也重置定位状态
    //     isPositioning.current = false;
    //     currentPositioningType.current = null;
    //   }
    // }, [playList, shouldExecutePositioning]);
  // 创建可靠的强制定位函数（直接替换原有的scrollToCurrentItem逻辑）
  const forceScrollToIndex = useCallback((currentIndex: number) => {
    console.log('【forceScrollToIndex调用】', { currentIndex });
    // const currentIndex = playListRef?.current?.findIndex(item => item.track_id === currentTrackId) ?? -1;
    if (currentIndex > -1) {
    try {
          // 设置手动滚动标记
          isManualScrolling.current = true;
          console.log('【接口调用前】scrollToIndex - 当前索引');
          listRef.current.scrollToIndex({
            index: currentIndex, 
            animated: false,
            viewPosition: 0 // 顶部对齐
          });
          setIsPositionVisible(true)
          console.log('【接口调用后】scrollToIndex - 当前索引');
          
          // 延迟重置标记
          if (manualScrollTimeoutRef.current) clearTimeout(manualScrollTimeoutRef.current);
          manualScrollTimeoutRef.current = setTimeout(() => {
            isManualScrolling.current = false;
            manualScrollTimeoutRef.current = null;
          }, 500);
        } catch (e) {
          console.log('【接口错误】scrollToIndex失败:', e);
          // 错误时重置标记
          isManualScrolling.current = false;
        }
      }
   
  }, []);
  

  
  useEffect(() => {
    if (playListRefreshContext?.hasPre === false  && isMounted.current) {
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
  // 在组件挂载时强制执行一次定位
  // useEffect(() => {
  //   // 组件挂载后，延迟执行强制定位
  //   const timer = setTimeout(() => {
  //     if (playList && playList.length > 0 && currentMediaId && !hasScrolledToCurrentItem.current) {
  //       console.log('【强制定位】组件挂载后自动定位');
  //       // 重置定位状态以确保可以定位
  //       isPositioning.current = false;
  //       hasScrolledToCurrentItem.current = false;
  //       forceScrollToCurrentItem();
  //     }
  //   }, 1000);
    
  //   return () => clearTimeout(timer);
  // }, []);

  // 所有的useEffect必须在组件顶层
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
      if (positioningTimeoutRef.current) {
        clearTimeout(positioningTimeoutRef.current);
        positioningTimeoutRef.current = null;
      }
      if (positioningResetTimeoutRef.current) {
        clearTimeout(positioningResetTimeoutRef.current);
        positioningResetTimeoutRef.current = null;
      }
      // 清理scrollingState定时器
      if (scrollingStateTimeoutRef.current) {
        clearTimeout(scrollingStateTimeoutRef.current);
        scrollingStateTimeoutRef.current = null;
      }
      if (fromLoadMoreTimeoutRef.current) {
        clearTimeout(fromLoadMoreTimeoutRef.current);
        fromLoadMoreTimeoutRef.current = null;
      }
      if (onLayoutTimeoutRef.current) {
        clearTimeout(onLayoutTimeoutRef.current);
        onLayoutTimeoutRef.current = null;
      }
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        debounceTimeoutRef.current = null;
      }
      if (manualScrollTimeoutRef.current) {
        clearTimeout(manualScrollTimeoutRef.current);
        manualScrollTimeoutRef.current = null;
      }
    };
  }, []);

  // 2. 播放状态初始化和更新 - 监听播放上下文
  useEffect(() => {    
      isRandomPlayRef.current = pageInfo.isRandom
  }, [pageInfo?.isRandom]); // 添加依赖，当播放模式变化时重新计算

  // 4. 更新所有函数引用，避免循环依赖
  // useEffect(() => {
  //   scrollToCurrentItemRef.current = () => {
  //     forceScrollToCurrentItem();
  //   };
  // }, [forceScrollToCurrentItem]);
  
  // 添加超时重置逻辑，确保不会卡在刷新状态
  useEffect(() => {
    if (isRefreshing) {
      // 如果刷新状态持续超过10秒，自动重置
      const autoResetTimer = setTimeout(() => {
        console.log('【自动重置】刷新状态持续过长，自动重置');
        setIsRefreshing(false);
        setShowRefreshHeader(false);
        setCanTriggerRefresh(false);
        
        // 重置所有相关标记
        requireManualRefresh.current = true;
        isLockingFirstVisibleMediaId.current = false;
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
      if (isRefreshing || showRefreshHeader) {
        console.log('【状态检查】发现异常状态，执行重置');
        setIsRefreshing(false);
        setShowRefreshHeader(false);
        setCanTriggerRefresh(false);
      }
    }, 3000);
    
    return () => {
      clearTimeout(checkAndResetTimer);
    };
  }, []);

  // 新增一个辅助函数，更准确地判断可见项
  // const getCorrectedViewableItems = (viewableItems: ExtendedViewToken[]) => {
  //   if (!viewableItems || viewableItems.length === 0) {
  //     return [];
  //   }
    
  //   // 按照新规则修正可见项列表:
  //   // 1. 如果项目少于6个，不做调整
  //   // 2. 如果项目是6个或更多，去掉最后一个
  //   // 3. 尝试添加第一个可见项的上一个项目
  //   let correctedItems = viewableItems;
    
  //   // 如果有足够的项目，去掉最后一个（实际UI上不可见）
  //   if (viewableItems.length >= 6) {
  //     correctedItems = viewableItems.slice(0, viewableItems.length - 1);
  //   }
    
  //   // 尝试添加第一个可见项的上一个项目
  //   if (viewableItems.length > 0 && playList) {
  //     const firstItem = viewableItems[0];
  //     if (firstItem && typeof firstItem.index === 'number' && firstItem.index > 0) {
  //       const previousItemIndex = firstItem.index - 1;
  //       if (previousItemIndex >= 0 && previousItemIndex < playList.length) {
  //         const previousItem = playList[previousItemIndex];
  //         if (previousItem) {
  //           // 构造一个与原viewableItems结构相似的项目
  //           const syntheticViewToken: ExtendedViewToken = {
  //             item: previousItem,
  //             key: previousItem.mediaId,
  //             index: previousItemIndex,
  //             isViewable: true,
  //             percentVisible: 100
  //           };
            
  //           // 将这个项目添加到校正后的列表前面
  //           correctedItems = [syntheticViewToken, ...correctedItems];
  //         }
  //       }
  //     }
  //   }
    
  //   return correctedItems;
  // };

  // 修改checkIsCurrentItemVisible函数
  // const checkIsCurrentItemVisible = useCallback(() => {
  //   if (!playListRef.current || !currentTrackIdRef.current || !listRef.current || !listRef.current.viewableItems) {
  //     return false;
  //   }
    
    
  //   // 获取当前项的索引和orderNum
  //   const currentIndex = playListRef.current?.findIndex(item => item.track_id === currentTrackIdRef.current);
    
  //   const visibleItems = listRef.current?.viewableItems || [];
  //   console.log('【播放ID变化】可见项数量:', visibleItems.length);
    
  //   // 直接从可见项数组中获取第一个和最后一个项目的索引
  //   const visibleStartIndex = visibleItems.length > 0 && visibleItems[0]?.index !== undefined ? 
  //                             visibleItems[0].index : 0;
  //   const visibleEndIndex = visibleItems.length > 0 && visibleItems[visibleItems.length - 1]?.index !== undefined ? 
  //                           visibleItems[visibleItems.length - 1].index : 5;
    
  //   // 检查当前项是否在校正后的可见项列表中
  //   const isVisible = currentIndex >= visibleStartIndex && currentIndex <= visibleEndIndex;
    
  //   return isVisible;
  // }, []);

  // 5. 监听当前播放项变化，处理定位逻辑
  // useEffect(() => {
  //   // 跳过初始空值
  //   if (!currentMediaId) {
  //     return;
  //   }

  //   // 更新引用
  //   const previousMediaId = currentMediaIdRef.current;
  //   currentMediaIdRef.current = currentMediaId;
    
  //   // 如果是首次设置，不需要特殊处理
  //   if (!previousMediaId) {
  //     lastPlayedMediaIdRef.current = currentMediaId;
  //     return;
  //   }
    
  //   // 跳过空播放列表
  //   if (emptyPlayList) return;
    
  //   const previousTrackId = getTrackId(previousMediaId);

  //   // 如果track_id没变，则退出
  //   if (currentTrackId === previousTrackId && previousTrackId !== null) {
  //     return;
  //   }
    
  //   // 如果是单曲循环，则退出
  //   if (isRandomPlayRef.current >= 3) {
  //     return;
  //   }
    
  //   // 查找当前和上一首歌在播放列表中的索引
  //   const currentIndex = playList.findIndex(item => item.track_id === currentTrackId && currentTrackId !== null);
  //   const previousIndex = playList.findIndex(item => item.track_id === previousTrackId && previousTrackId !== null);
    
  //   // 获取当前可见的项目索引范围 - 直接使用viewableItems，不进行多余的排序
  //   const visibleItems = listRef.current?.viewableItems || [];
    
  //   // 直接从可见项数组中获取第一个和最后一个项目的索引
  //   const visibleStartIndex = visibleItems.length > 0 && visibleItems[0]?.index !== undefined ? 
  //                             visibleItems[0].index : 0;
  //   const visibleEndIndex = visibleItems.length > 0 && visibleItems[visibleItems.length - 1]?.index !== undefined ? 
  //                           visibleItems[visibleItems.length - 1].index : 5;

  //   // 主动检查当前播放项是否在可视范围内
  //   const actuallyVisible = checkIsCurrentItemVisible();
    
  //   // 检查当前项是否是可见列表的最后一项或倒数第二项（考虑偏差）
  //   const isLastVisibleItem = currentIndex === visibleEndIndex || currentIndex === visibleEndIndex - 1;
    
  //   // 规则1: 当新的mediaId在可视范围内并且不是可见列表的最后一项或倒数第二项时，不需要定位
  //   if (actuallyVisible && !isLastVisibleItem) {
  //     return;
  //   }
    
  //   // 即使当前项可见，如果它是可见列表的最后一项或倒数第二项，仍然执行定位
  //   if (actuallyVisible && isLastVisibleItem) {
  //     // 定位到可见列表的第二个项目
  //     const targetIndex = Math.max(1, visibleStartIndex + 1);
      
  //     try {
  //       listRef.current.scrollToIndex({
  //         index: targetIndex,
  //         animated: false,
  //         viewPosition: 0 // 顶部对齐
  //       });
  //     } catch (e) {
  //       forceScrollToCustomIndex(targetIndex, PositioningType.MEDIA_CHANGE);
  //     }
      
  //     return;
  //   }

  //   // 到这里表示当前项不在可视范围内，需要根据不同情况进行定位
    
  //   // 随机播放模式的处理
  //   if (isRandomPlayRef.current === 2) {
  //     console.log('【随机播放】检测到随机播放模式下媒体切换，执行定位');
  //     // 使用PositioningType.MEDIA_CHANGE确保最高优先级
  //     forceScrollToCurrentItem(PositioningType.MEDIA_CHANGE);
  //     return;
  //   }
    
  //   // 顺序播放模式下的处理
    
  //   // 判断当前项与可见列表的相对位置
  //   if (currentIndex < visibleStartIndex) {
  //     // 规则2: 如果是可见列表的上一个，定位到新的mediaId对应的index
      
  //     // 直接定位到当前项
  //     try {
  //       listRef.current.scrollToIndex({
  //         index: currentIndex,
  //         animated: false,
  //         viewPosition: 0.1 // 靠近顶部位置
  //       });
  //     } catch (e) {
  //       forceScrollToCurrentItem(PositioningType.MEDIA_CHANGE);
  //     }
      
  //     return;
  //   } else if (currentIndex > visibleEndIndex) {
  //     // 规则3: 如果是可见列表的下一个，定位到可见列表的第二个item
  //     const targetIndex = Math.max(1, visibleStartIndex + 1); // 可见列表的第二个项目
      
  //     // 定位到可见列表的第二个项
  //     try {
  //       listRef.current.scrollToIndex({
  //         index: targetIndex, 
  //         animated: false,
  //         viewPosition: 0 // 顶部对齐
  //       });
  //     } catch (e) {
  //       // 如果直接定位失败，使用自定义索引的强制定位
  //       forceScrollToCustomIndex(targetIndex, PositioningType.MEDIA_CHANGE);
  //     }
      
  //     return;
  //   }
    
  //   // 其他情况，可能是跳跃播放，直接定位到当前项
  //   forceScrollToCurrentItem(PositioningType.MEDIA_CHANGE);
    
  //   // 更新上一次播放的媒体ID
  //   lastPlayedMediaIdRef.current = currentMediaId;
  // }, [currentMediaId, currentTrackId, checkIsCurrentItemVisible, forceScrollToCurrentItem, forceScrollToCustomIndex]);


  useEffect(() => { 
    console.log('【useEffect开始】currentTrackIdRef.current:', currentTrackIdRef.current);
    console.log('【useEffect开始】currentTrackId:', currentTrackId);
    console.log('【useEffect开始】playListRef.current:', playListRef.current?.length);
    console.log('【useEffect开始】playList:', playList?.length);
    // 获取当前可见的项目索引范围 - 直接使用viewableItems，不进行多余的排序
    const visibleItems = listRef.current?.viewableItems || [];
    console.log('【播放ID变化】可见项数量:', visibleItems.length);
    
    // 直接从可见项数组中获取第一个和最后一个项目的索引
    const visibleStartIndex = visibleItems.length > 0 && visibleItems[0]?.index !== undefined ? 
                              visibleItems[0].index : 0;
    const visibleEndIndex = visibleItems.length > 0 && visibleItems[visibleItems.length - 1]?.index !== undefined ? 
                            visibleItems[visibleItems.length - 1].index : 5;
    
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
      
    } else if (playListRef.current !== playList) {
      console.log('【播放列表变化】列表已更新');
      const currentIndex = playList?.findIndex(item => item.track_id === currentTrackIdRef.current);
      console.log('【播放列表变化】当前索引:', currentIndex);
      if (currentIndex === -1 || currentIndex === undefined) {
        console.log('【播放列表变化】未找到当前项，退出');
        return;
      }
      playListRef.current = playList;
      console.log('【播放列表变化】检查当前项是否可见');
      const isVisible = currentIndex >= visibleStartIndex && currentIndex <= visibleEndIndex;
      console.log('【播放列表变化】当前项是否可见:', isVisible);
      if (isVisible) {
        console.log('【随机播放】当前播放项已在可见范围内，无需定位');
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
    console.log('【useEffect结束】没有满足任何条件');
  }, [currentTrackId, playList])

  // 6. 监听isListReady变化，处理初始化定位
  // useEffect(() => {
  //   if (!isListReady || emptyPlayList || !currentMediaId || hasScrolledToCurrentItem.current || hasExecutedInitialPositioning.current) {
  //     return;
  //   }
    
  //   console.log('【播放列表】列表已准备好，开始初始定位:', {
  //     currentMediaId,
  //     totalItems: playList?.length,
  //     isListReady,
  //     hasExecutedInitial: hasExecutedInitialPositioning.current
  //   });
    
  //   // 标记已执行初始定位
  //   hasExecutedInitialPositioning.current = true;
    
  //   // 直接调用scrollToCurrentItem
  //   setTimeout(() => {
  //     hasScrolledToCurrentItem.current = false;
  //     isPositioning.current = false;
  //     forceScrollToCurrentItem(PositioningType.INITIAL);
  //   }, 100);
  // }, [isListReady, forceScrollToCurrentItem, currentMediaId]);

  // 7. 监听播放列表顺序变化
  // useEffect(() => {
  //   if (emptyPlayList || !currentMediaId) return;
    
  //   // 只在isAsc真的发生变化时才执行
  //   if (lastAscRef.current !== pageInfo.isAsc) {
  //     // 先获取当前的trackId
  //     const currentTrackId = getTrackId(currentMediaId);
      
  //     // 更新引用
  //     lastAscRef.current = pageInfo.isAsc;
      
  //     if (currentTrackId) {
  //       // 标记需要在列表更新后定位
  //       pendingOrderChangePositioning.current = true;
  //       oldTrackIdForOrderChange.current = currentTrackId;
        
  //       // 立即请求完整的播放列表
  //       try {
  //         // 不使用await，避免阻塞UI
  //         NativeModules.RNAudioPlayer.refreshList(false).catch((error: Error) => {
  //           // 错误处理
  //         });
  //       } catch (error) {
  //         // 错误处理
  //       }
  //     }
  //   }
  // }, [pageInfo.isAsc, currentMediaId, playList]);

  // 监听播放列表更新，处理定位
  // useEffect(() => {
  //   // 确保列表存在且有等待处理的顺序变化定位
  //   if (playList && pendingOrderChangePositioning.current && oldTrackIdForOrderChange.current) {
  //     const trackId = oldTrackIdForOrderChange.current;
  //     const newIndex = playList.findIndex(item => getTrackId(item.mediaId) === trackId);
      
  //     // 重置标记
  //     pendingOrderChangePositioning.current = false;
  //     oldTrackIdForOrderChange.current = null;
      
  //     if (newIndex >= 0) {
  //       // 延迟一点执行定位，确保UI已更新
  //       setTimeout(() => {
  //         // 直接强制定位到找到的索引
  //         try {
  //           if (listRef.current) {
  //             // 方法1: 直接定位到索引
  //             listRef.current.scrollToIndex({
  //               index: newIndex,
  //               animated: true,
  //               viewPosition: 0.3 // 尝试让项目在视图上部位置
  //             });
              
  //             // 额外标记当前项可见
  //             hasScrolledToCurrentItem.current = true;
  //           }
  //         } catch (error) {
  //           // 出错时回退到备用方法
  //           forceScrollToCustomIndex(newIndex, PositioningType.ORDER_CHANGE);
  //         }
  //       }, 300);
  //     } else {
  //       // 未找到特定trackId时，尝试定位到当前媒体
  //       forceScrollToCurrentItem(PositioningType.ORDER_CHANGE);
  //     }
  //   }
  // }, [playList, forceScrollToCustomIndex, forceScrollToCurrentItem]);

  // 8. 播放列表更新，不再触发定位，仅更新引用
  // useEffect(() => {
  //   // 仅更新引用，不触发定位
  //   if (playList) {
  //     playListRef.current = playList;
      
  //     // 如果是随机播放模式，且有当前播放的媒体ID，则在播放列表更新后主动定位
  //     if (isRandomPlayRef.current === 2 && currentMediaId && !isPositioning.current) {
  //       console.log('【随机播放】检测到随机播放模式下播放列表更新，准备定位到当前播放项');
        
  //       // 计算当前播放曲目的索引
  //       const currentTrackId = getTrackId(currentMediaId);
  //       if (!currentTrackId) {
  //         return;
  //       }
        
  //       const currentIndex = playList.findIndex(item => item.track_id === currentTrackId);
  //       if (currentIndex === -1) {
  //         console.log('【随机播放】未找到当前播放项，无法定位');
  //         return;
  //       }
        
  //       // 检查当前项是否在可见范围内
  //       const isVisible = checkIsCurrentItemVisible();
  //       if (isVisible) {
  //         console.log('【随机播放】当前播放项已在可见范围内，无需定位');
  //         return;
  //       }
        
  //       console.log('【随机播放】找到当前播放项索引:', currentIndex, '，执行定位');
        
  //       // 设置一个短暂的延迟，确保UI已完全更新
  //       setTimeout(() => {
  //         // 避免连续多次定位
  //         if (!isPositioning.current) {
  //           console.log('【随机播放】执行强制定位到当前播放项');
  //           forceScrollToCurrentItem(PositioningType.MEDIA_CHANGE);
  //         }
  //       }, 300);
  //     }
  //   }
  // }, [playList, currentMediaId, forceScrollToCurrentItem]);

  // 9. 监听isCurrentItemVisible变化，控制定位按钮的显示
  // useEffect(() => {
  //   // 将可见状态记录在内部状态中
  //   if (isCurrentItemVisible !== null) {
  //     console.log('【播放列表】更新isCurrentItemVisible:', isCurrentItemVisible);
  //   }
  // }, [isCurrentItemVisible]);
  
  // 在BigList渲染完成后触发初始定位
  // useEffect(() => {
  //   if (playList && playList.length > 0 && currentMediaId && isViewRendered && !hasScrolledToCurrentItem.current) {
  //     // 如果顺序变化已触发定位，则跳过初始化定位
  //     if (hasExecutedOrderChangePositioning.current) {
  //       console.log('【定位】初始化定位被跳过，因为顺序变化已触发定位');
  //       return;
  //     }
      
  //     console.log('【定位】初始化定位条件已满足，延迟执行定位');
      
  //     // 设置一个标记，避免重复执行初始定位
  //     const isInitialPositioning = !hasScrolledToCurrentItem.current && !isPositioning.current;
      
  //     // 强制重置定位状态，确保可以执行初始定位
  //     isPositioning.current = false;
      
  //     const timeoutId = setTimeout(() => {
  //       if (isInitialPositioning && !hasExecutedOrderChangePositioning.current) {
  //         console.log('【定位】执行初始定位，强制设置isPositioning为false');
          
  //         // 确保可以执行定位
  //         if (positioningResetTimeoutRef.current) {
  //           clearTimeout(positioningResetTimeoutRef.current);
  //         }
          
  //         if (scrollToCurrentItemRef && scrollToCurrentItemRef.current) {
  //           scrollToCurrentItemRef.current();
  //         }
  //       }
  //     }, 500);
      
  //     return () => clearTimeout(timeoutId);
  //   }
  // }, [playList, currentMediaId, isViewRendered]);

  // 处理组件渲染完成
  // const handleComponentLayout = useCallback(() => {
  //   if (!initialLayoutCompleted.current) {
  //     console.log('【定位】组件初始布局完成');
  //     initialLayoutCompleted.current = true;
  //     setIsViewRendered(true);
  //   }
  // }, []);

  // 使用防抖包装handleScroll函数
  const debouncedScroll = useCallback(
    debounce((event: NativeSyntheticEvent<NativeScrollEvent>) => {
      try {
        if (!event || !event.nativeEvent) {
          return;
        }
        
        const currentY = event.nativeEvent.contentOffset.y;
        
        // 当列表滚动到顶部(Y≤0)且未处于刷新或加载状态时，设置可以刷新
        if (currentY <= 0) {
          // 在顶部时确保可以刷新
          if (!canRefresh) {
            console.log('【防抖滚动】设置canRefresh=true，因为已滚动到顶部');
            setCanRefresh(true);
          }
          if (!canTriggerRefresh && !isRefreshing && !loadingMore && !isRefreshLocked) {
            console.log('【防抖滚动】设置canTriggerRefresh=true，因为已滚动到顶部');
            setCanTriggerRefresh(true);
          }
        }
        
        // 减少不必要的状态更新和操作，只在需要时更新
        const shouldUpdateScrollState = Math.abs(currentY - lastScrollY.current) > 5;
        
        // 仅在有显著变化时才标记为已经滚动
        if (shouldUpdateScrollState && !userHasScrolled.current) {
          userHasScrolled.current = true;
        }
        
        // 滚动时自动设置滚动状态，减少状态更新次数
        if (!isScrolling && shouldUpdateScrollState) {
          setIsScrolling(true);
          
          // 清除之前的定时器
          if (scrollTimeoutRef.current) {
            clearTimeout(scrollTimeoutRef.current);
          }
          
          // 设置新的定时器
          scrollTimeoutRef.current = setTimeout(() => {
            setIsScrolling(false);
            scrollTimeoutRef.current = null;
            
            // 滚动停止在顶部时才处理刷新
            if (currentY <= 0 && !isRefreshing && !loadingMore && !isRefreshLocked) {
              // 确保可以刷新
              setCanRefresh(true);
              setCanTriggerRefresh(true);
            }
          }, 200);
        } else if (isScrolling && scrollTimeoutRef.current) {
          // 清除之前的定时器
          clearTimeout(scrollTimeoutRef.current);
          
          // 设置新的定时器
          scrollTimeoutRef.current = setTimeout(() => {
            setIsScrolling(false);
            scrollTimeoutRef.current = null;
          }, 200);
        }
        
        // 计算滚动方向
        const isScrollingDown = currentY > lastScrollY.current;
        const scrollDelta = currentY - lastScrollY.current;
        
        // 更新最后一次滚动位置
        lastScrollY.current = currentY;
        
        // 检测是否在顶部并且正在向下拉动
        if (currentY <= 2) { // 放宽顶部检测条件（安卓上可能不会精确到0）
          // 计算下拉距离 - 针对安卓进行优化
          if (scrollDelta < 0) {
            // 安卓下增加下拉敏感度
            pullMoveY.current = Math.min(50, pullMoveY.current - scrollDelta * 1.5); 
          } else {
            pullMoveY.current = Math.max(0, pullMoveY.current - scrollDelta);
          }
          
          // 只有在初始渲染完成后才处理下拉刷新
          // if (didInitialRender.current) {
          //   // 如果下拉距离超过阈值，显示刷新头部
          //   if (pullMoveY.current > 8 && !showRefreshHeader && !isRefreshing && !loadingMore && !isRefreshLocked) {
          //     setShowRefreshHeader(true);
          //   }
            
          //   // 如果正在下拉且达到触发条件，则触发刷新
          //   const triggerThreshold = 15;
            
          //   // 只有当下拉距离超过阈值时才触发刷新，并确保只触发一次
          //   if (pullMoveY.current > triggerThreshold && !isRefreshing && !loadingMore && !isRefreshLocked) {
          //     if (!canTriggerRefresh) {
          //       console.log('【调试日志】滚动下拉距离超过阈值，设置canTriggerRefresh=true', {
          //         pullMoveY: pullMoveY.current,
          //         triggerThreshold
          //       });
          //       setCanTriggerRefresh(true);
          //     }
              
          //     // 延迟一小段时间，确保canTriggerRefresh状态已更新
          //     setTimeout(() => {
          //       if (!isRefreshing && !loadingMore && !isRefreshLocked && handleRefreshRef.current) {
          //         console.log('【调试日志】滚动触发handleRefresh', {
          //           pullMoveY: pullMoveY.current,
          //           canTriggerRefresh,
          //           isRefreshing,
          //           loadingMore,
          //           isRefreshLocked
          //         });
          //         handleRefreshRef.current();
          //       }
          //     }, 50);
          //   }
          // }
        } else if (currentY > 10 && showRefreshHeader && !isRefreshing) {
          // 已经离开顶部，重置下拉状态
          setShowRefreshHeader(false);
          pullMoveY.current = 0;
        }
        
        // 检测是否滚动到底部，触发上拉加载
        if (!loadingMore && isScrollingDown && event.nativeEvent.contentSize && event.nativeEvent.layoutMeasurement) {
          const contentHeight = event.nativeEvent.contentSize.height;
          const scrollViewHeight = event.nativeEvent.layoutMeasurement.height;
          const scrollOffset = currentY;
          
          // 计算触发位置：当内容底部与可视区域底部的距离小于屏幕高度的20%时触发
          const distanceFromBottom = contentHeight - scrollOffset - scrollViewHeight;
          const triggerThreshold = scrollViewHeight * 0.2;
          
          // 当滚动到接近底部，且正在向下滚动时触发加载更多
          if (distanceFromBottom < triggerThreshold) {
            if (handleLoadMoreRef.current) {
              handleLoadMoreRef.current();
            }
          }
        }
      } catch (error) {
        console.log('【防抖滚动】捕获到错误:', error);
      }
    }, 50),
    [
      isScrolling, 
      canRefresh, 
      isRefreshing, 
      loadingMore, 
      canTriggerRefresh, 
      showRefreshHeader,
      isRefreshLocked
    ]
  );

  // 修改handleScroll函数实现，确保nativeEvent不会为null
  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    // 立即保存需要的值，避免后续访问已回收的事件对象
    if (event && event.nativeEvent) {
      const currentY = event.nativeEvent.contentOffset.y;
      const contentHeight = event.nativeEvent.contentSize?.height || 0;
      const scrollViewHeight = event.nativeEvent.layoutMeasurement?.height || 0;
      
      // 只要有滚动事件，立即设置为滚动状态
      if (!isScrolling) {
        setIsScrolling(true);
        
        // 同时设置UI滚动状态
        setScrollingState(true);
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
        
        // 滚动停止在顶部时才处理刷新
        if (currentY <= 0 && !isRefreshing && !loadingMore && !isRefreshLocked) {
          // 确保可以刷新
          setCanRefresh(true);
          setCanTriggerRefresh(true);
        }
      }, 300); // 延长至300ms
      
      // 给UI状态更长的延迟，确保滚动完全停止
      if (scrollingStateTimeoutRef.current) {
        clearTimeout(scrollingStateTimeoutRef.current);
        scrollingStateTimeoutRef.current = null;
      }
      
      scrollingStateTimeoutRef.current = setTimeout(() => {
        setScrollingState(false);
        scrollingStateTimeoutRef.current = null;
      }, 500); // 给UI状态设置更长的延迟(500ms)
      
      // 保存必要的值到当前状态，避免在防抖函数中访问已回收的事件对象
      lastScrollY.current = currentY;
      
      // 使用克隆的事件对象调用防抖函数
      const safeEvent = {
        nativeEvent: {
          contentOffset: { y: currentY },
          contentSize: { height: contentHeight, width: event.nativeEvent.contentSize?.width || 0 },
          layoutMeasurement: { height: scrollViewHeight, width: event.nativeEvent.layoutMeasurement?.width || 0 }
        }
      } as NativeSyntheticEvent<NativeScrollEvent>;
      
      debouncedScroll(safeEvent);
    } else {
      console.log('【滚动】警告: 收到无效的滚动事件');
    }
  }, [debouncedScroll, isScrolling, isRefreshing, loadingMore, isRefreshLocked]);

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
      isLockingFirstVisibleMediaId.current = true;
      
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
      isLockingFirstVisibleMediaId.current = false;
      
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
      isLockingFirstVisibleMediaId.current = false;
      // 重置标记
      // shouldLocateToFirstVisibleItem.current = false;
    }
  }, [playList, currentMediaId]);

  // 添加直接处理下拉触摸事件的状态和引用
  const touchStartY = useRef(0);
  const touchingList = useRef(false);
  const [lastY, setLastY] = useState(0);
  
  // 直接处理触摸开始事件，不依赖于滚动
  const handleTouchStart = useCallback((e: any) => {
    // 只在列表顶部时记录触摸起点
    if (lastScrollY.current <= 5 && !isRefreshing && !loadingMore && !isRefreshLocked) {
      touchStartY.current = e.nativeEvent.pageY || e.nativeEvent.touches[0]?.pageY || 0;
      touchingList.current = true;
    }
  }, [isRefreshing, loadingMore, isRefreshLocked]);
  
  // 处理触摸移动事件
  const handleTouchMove = useCallback((e: any) => {
    if (!touchingList.current || isRefreshing || loadingMore || isRefreshLocked) {
      return;
    }
    
    // 获取当前触摸位置
    const touchY = e.nativeEvent.pageY || e.nativeEvent.touches[0]?.pageY || 0;
    // 计算下拉距离
    const pullDistance = touchY - touchStartY.current;
    
    // 只处理向下拉的情况
    if (pullDistance > 0 && lastScrollY.current <= 5) {
      // 更新下拉计数
      pullMoveY.current = pullDistance;
      setLastY(touchY);
      
      // 应用阻尼效果，让下拉感觉更自然，但不要太阻尼，增加响应度
      const dampedDistance = Math.min(refreshHeaderHeight * 2, pullDistance * 0.8);
      pullDownAnim.setValue(dampedDistance);
      
      // 如果下拉距离超过阈值（非常小的阈值，刚好能显示刷新头部），显示刷新头部并立即触发刷新
      if (pullDistance > 5 && !showRefreshHeader && !isRefreshing && !loadingMore && !isRefreshLocked) {
        if (playListRef.current?.[0]?.radio_id) {
          return;
        }
        console.log('【调试日志】触摸移动满足刷新条件', {
          pullDistance,
          showRefreshHeader,
          isRefreshing,
          loadingMore,
          isRefreshLocked
        });
        setShowRefreshHeader(true);
        // 确保可以刷新
        setCanRefresh(true);
        setCanTriggerRefresh(true);
        
        // 立即触发刷新功能
        if (handleRefreshRef.current) {
          console.log('【调试日志】触摸移动触发handleRefresh');
          // 强制保持刷新动画位置
          pullDownAnim.setValue(refreshHeaderHeight);
          handleRefreshRef.current();
        }
      }
    }
  }, [isRefreshing, loadingMore, isRefreshLocked, showRefreshHeader, refreshHeaderHeight, pullDownAnim]);
  
  // 处理触摸结束事件
  const handleTouchEnd = useCallback((e: any) => {
    if (!touchingList.current) {
      return;
    }
    
    // 读取当前触摸位置
    const touchY = lastY;
    const pullDistance = touchY - touchStartY.current;
    
    // 重置触摸状态
    touchingList.current = false;
    touchStartY.current = 0;
    
    // 如果已经在刷新中，不做任何处理
    if (isRefreshing || loadingMore || isRefreshLocked) {
      return;
    }
    
    // 如果未触发刷新，则执行回弹动画
    if (!showRefreshHeader) {
      performSnapbackAnimation();
    }
    
    // 重置下拉距离
    pullMoveY.current = 0;
  }, [isRefreshing, loadingMore, isRefreshLocked, showRefreshHeader, lastY]);

  // 修改回弹动画函数，让刷新完成后立即回弹
  const performSnapbackAnimation = useCallback(() => {
    // 立即执行回弹动画，不再延迟
    // 回弹动画
    Animated.spring(pullDownAnim, {
      toValue: 0,
      speed: 14,
      bounciness: 4,
      useNativeDriver: true
    }).start(() => {
      // 动画开始时就隐藏刷新头部文字，不等到动画结束
      setShowRefreshHeader(false);
      pullDownAnim.setValue(0);
    });
    
  }, [pullDownAnim]);

  // 修改handleRefresh函数，确保在刷新完成后正确回弹
  const handleRefresh = useCallback(async () => {
    // console.log('【调试日志】handleRefresh被调用', {
    //   loadingMore: loadingMore, 
    //   isRefreshing: isRefreshingRef.current,
    //   isRefreshLocked: isRefreshLocked,
    //   hasPre: playListRefreshContext?.hasPre,
    //   stackTrace: new Error().stack
    // });
    
    // 防止重复触发刷新
    if (loadingMore || isRefreshingRef.current || isRefreshLocked) {
      // 即使忽略刷新请求，也应该执行回弹动画
      performSnapbackAnimation();
      return;
    }
    
    // 判断是否已经是第一页
    if (playListRefreshContext?.hasPre === false) {
      console.log('【下拉刷新】已经是第一页，退出');
      NativeToast.showToast("已经是第一页了");
      performSnapbackAnimation();
      return;
    }
    
    console.log('【调试日志】handleRefresh开始执行刷新操作');
    
    // 保持刷新头部展示的位置
    pullDownAnim.setValue(refreshHeaderHeight);
    
    // 设置刷新状态和锁定
    isRefreshingRef.current = true;
    // lastRefreshTimeRef.current = Date.now();
    setIsRefreshing(true);
    setShowRefreshHeader(true);
    setCanTriggerRefresh(false);
    setIsRefreshLocked(true);
    
    try {
      // 锁定第一个可见项，防止刷新过程中更新
      isLockingFirstVisibleMediaId.current = true;
      
      // 设置加载状态
      setLoadingMore(true);
      loadingMoreRef.current = true;
      
      // 执行刷新
      console.log('【下拉刷新】调用刷新API: NativeModules.RNAudioPlayer.refreshList(false)');
      try {
        await NativeRNAudioPlayer.refreshList(false);
        console.log('【下拉刷新】刷新API调用成功');
      } catch (apiError) {
        console.error('【下拉刷新】刷新API调用失败:', apiError);
        // 尽管API可能失败，继续执行以重置状态
      }
      
      // 重置刷新状态
      loadingMoreRef.current = false;
      setLoadingMore(false);
      setIsRefreshing(false);
      isLockingFirstVisibleMediaId.current = false;
      isRefreshingRef.current = false;
      
      // 执行回弹动画
      performSnapbackAnimation();
      
      // 清除可能已设置的超时定时器
      // if (refreshTimeoutRef.current) {
      //   clearTimeout(refreshTimeoutRef.current);
      //   refreshTimeoutRef.current = null;
      // }
      
      // 延迟解锁刷新功能
      refreshLockTimeoutRef.current = setTimeout(() => {
        if (!isMounted.current) return;
        setIsRefreshLocked(false);
        setCanTriggerRefresh(true);
        setShowRefreshHeader(false);
      }, 2000);
      
    } catch (error) {
      // 重置所有状态
      loadingMoreRef.current = false;
      setLoadingMore(false);
      setIsRefreshing(false);
      isLockingFirstVisibleMediaId.current = false;
      isRefreshingRef.current = false;
      
      // 执行回弹动画
      performSnapbackAnimation();
      
      // 失败后延迟解锁
      refreshLockTimeoutRef.current = setTimeout(() => {
        if (!isMounted.current) return;
        setIsRefreshLocked(false);
        setCanTriggerRefresh(true);
        setShowRefreshHeader(false);
      }, 2000);
    }
  }, [isRefreshing, loadingMore, isRefreshLocked, canTriggerRefresh, canRefresh, performSnapbackAnimation, refreshHeaderHeight, pullDownAnim]);

  // 更新handleRefresh引用
  useEffect(() => {
    handleRefreshRef.current = handleRefresh;
    console.log('【播放列表】更新handleRefreshRef引用');
  }, [handleRefresh]);
  
  // 优化renderItem，使用memo包装防止不必要的重渲染
  const renderItem = useCallback(({ item, index }: { item: PlayItem; index: number }) => {
    return <PlayListItem 
      key={`${item.mediaId}-${item.orderNum}`} 
      item={item} 
      currentMediaId={currentMediaId || ''} 
      currentTrackId={currentTrackId}
    />;
  }, [currentMediaId, currentTrackId]);

  // 修改handleViewableItemsChanged函数
  const handleViewableItemsChanged = useCallback(({ viewableItems, changed }: { viewableItems: ExtendedViewToken[], changed: ExtendedViewToken[] }) => {
    // 如果是手动滚动中，不更新isPositionVisible状态
    if (isManualScrolling.current) {
      console.log('【播放ID变化】跳过可见性更新，因为正在手动滚动');
      return;
    }
    
    // 跳过空播放列表
    console.log('【播放ID变化】viewableItems');
    if (!playList) return;
    
    // 使用校正后的可见项列表
    // const correctedViewableItems = getCorrectedViewableItems(viewableItems);
    // 获取当前项的索引和orderNum
    const currentIndex = playList.findIndex(item => item.radio_id ? item.mediaId === currentMediaId : item.track_id === currentTrackIdRef.current) ?? -1;
    console.log('【播放ID变化】当前索引:', currentIndex);
    const visibleItems = viewableItems || [];
    console.log('【播放ID变化】可见项数量:', visibleItems.length);
    
    // 直接从可见项数组中获取第一个和最后一个项目的索引
    const visibleStartIndex = visibleItems.length > 0 && visibleItems[0]?.index !== undefined ? 
                              visibleItems[0].index : 0;
    console.log('【播放ID变化】可见项开始索引:', visibleStartIndex);
    const visibleEndIndex = visibleItems.length > 0 && visibleItems[visibleItems.length - 1]?.index !== undefined ? 
                            visibleItems[visibleItems.length - 1].index : 5;
    console.log('【播放ID变化】可见项结束索引:', visibleEndIndex);
    if (visibleStartIndex === null || visibleEndIndex === null) {
      setIsPositionVisible(false);
      return;
    }
    // 检查当前项是否在校正后的可见项列表中
    const isVisible = currentIndex >= visibleStartIndex && currentIndex <= visibleEndIndex;
    console.log('【播放ID变化】当前项是否可见:', isVisible);
    setIsPositionVisible(isVisible);
    // 检查并设置列表就绪状态 - 当有可见项时认为列表已就绪
    // if (!isListReady && correctedViewableItems.length > 0) {
    //   console.log('【播放列表】检测到可见项，设置列表为就绪状态');
    //   setIsListReady(true);
    //   didInitialRender.current = true;
    // }

    // 更新首个可见项
    // if (!isLockingFirstVisibleMediaId.current && correctedViewableItems.length > 0) {
    //   // 更新首个可见项
    //   const firstVisibleItem = correctedViewableItems.find(item => 
    //     item.isViewable && (item.percentVisible === undefined || item.percentVisible > 80)
    //   );
      
    //   if (firstVisibleItem && firstVisibleItem.item) {
    //     firstVisibleMediaIdRef.current = firstVisibleItem.item.mediaId;
    //   }
    // }

    // 检查第一个item是否在可视范围内
    // const isFirstItemVisible = correctedViewableItems.some(
    //   (item) => item.index === 0 && 
    //            item.isViewable && 
    //            (item.percentVisible === undefined || item.percentVisible > 80)
    // );
    
    // 只有在初始渲染完成后且状态真正变化时才处理刷新逻辑
    // if (didInitialRender.current && !isPositioning.current) {
    //   // 状态需要变化时才更新canRefresh
    //   if (isFirstItemVisible !== canRefresh) {
    //     setCanRefresh(isFirstItemVisible);
        
    //     // 如果第一个item可见且用户已滚动，设置为可触发刷新状态
    //     if (isFirstItemVisible && (userHasScrolled.current || lastScrollY.current === 0)) {
    //       setCanTriggerRefresh(true);
    //     }
    //   } 
    //   // 即使状态没变，只要第一个item可见且用户已滚动，也应允许刷新
    //   else if (isFirstItemVisible && userHasScrolled.current && !canTriggerRefresh) {
    //     setCanTriggerRefresh(true);
    //   }
    // }

    // 检查最后一个item是否在可视范围内
    // const isLastItem = correctedViewableItems.some(
    //   (item) => item.index === (playList?.length || 0) - 1 && 
    //            item.isViewable && 
    //            (item.percentVisible === undefined || item.percentVisible > 80)
    // );
    
    // 只有当状态真正变化时才更新
    // if (!isPositioning.current && isLastItem !== isLastItemVisible) {
    //   setIsLastItemVisible(isLastItem);
    //   // 当最后一项变为可见且未加载更多时，触发加载
    //   if (isLastItem && !loadingMore && handleLoadMoreRef.current) {
    //     console.log('【调试日志】检测到最后一项可见，自动触发handleLoadMore', {
    //       isLastItem,
    //       loadingMore,
    //       length: playList?.length || 0
    //     });
    //     handleLoadMoreRef.current();
    //   }
    // }
  }, [ 
    playList,
    // currentMediaId, 
    // canRefresh,
    // canTriggerRefresh,
    // isLastItemVisible,
    // loadingMore,
    // playList?.length
  ]);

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
  
  // useEffect(() => {
  //   handleRefreshRef.current = handleRefresh;
  // }, [handleRefresh]);
  
  useEffect(() => {
    handleScrollRef.current = handleScroll;
  }, [handleScroll]);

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
  if (!playList) {
    return null;
  }

  // 渲染时也打印状态
  console.log('【播放列表】渲染:', {
    hasScrolled: hasScrolledToCurrentItem.current,
    isCurrentItemVisible: !isPositionVisible,
    // currentPositioningType: currentPositioningType.current
  });

  // 渲染完整的播放列表
  return (
    <View 
      style={[styles.container, { backgroundColor: 'transparent' }]}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <View style={styles.listContainer}>
        {/* 自定义刷新指示器 */}
        <Animated.View 
          style={[
            styles.refreshHeader, 
            { 
              transform: [{ translateY: pullDownAnim }],
              opacity: showRefreshHeader ? 1 : 0,
              height: refreshHeaderHeight,
              position: 'absolute',
              top: -refreshHeaderHeight,
              left: 0,
              right: 0,
              zIndex: 10,
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'row',
              backgroundColor: 'transparent' as any
            }
          ]}
          pointerEvents="none"
        >
          <Text style={[styles.refreshIcon, { color: theme.textColor }]}>
            {isRefreshing ? '↻' : '↓'}
          </Text>
          <Text style={[styles.refreshText, { color: theme.textColor }]}>
            {isRefreshing ? '正在刷新...' : '下拉刷新'}
          </Text>
          {isRefreshing && (
            <ActivityIndicator 
              size="small" 
              color={theme.textColor} 
              style={{ marginLeft: 8 }} 
            />
          )}
        </Animated.View>
        
        {/* 替换PullToRefresh组件为Animated.View */}
        <Animated.View
          style={{
            flex: 1,
            transform: [{ translateY: pullDownAnim }]
          }}
        >
          {/* BigList组件 */}
          <BigList<PlayItem>
            ref={listRef}
            data={playList}
            renderItem={renderItem}
            itemHeight={xmCarUIShortSpace(128)}
            onViewableItemsChanged={handleViewableItemsChanged}
            keyExtractor={(item: PlayItem) => `${item.mediaId}-${item.orderNum}`}
            showsVerticalScrollIndicator={false}
            bounces={true}
            alwaysBounceVertical={true}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            footerHeight={loadingMore && !canRefresh ? xmCarUIShortSpace(60) : 0}
            renderFooter={renderFooter}
            headerHeight={0}
            renderHeader={() => <View />}
            onEndReached={(info: any) => {
              const now = new Date().getTime();
              console.log('【onEndReached触发】', {
                info,
                isPositioning: isPositioning.current,
                lastPositioningTime: now - lastPositioningTime.current,
                lastOrderChangeTime: now - lastOrderChangeTime.current,
                playListLength: playList?.length,
                isManualScrolling: isManualScrolling.current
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

              if (isManualScrolling.current) {
                return;
              }

              handleLoadMore();
            }}
            onEndReachedThreshold={0.2}
            onLayout={(event: any) => {
              // 记录事件触发和尺寸信息
              console.log(`【onLayout】BigList布局事件触发，尺寸:`, 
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
                
                // 清除之前可能存在的定时器
                if (positioningResetTimeoutRef.current) {
                  clearTimeout(positioningResetTimeoutRef.current);
                  positioningResetTimeoutRef.current = null;
                }
                
                if (positioningTimeoutRef.current) {
                  clearTimeout(positioningTimeoutRef.current);
                  positioningTimeoutRef.current = null;
                }
                
                // 延迟执行定位，确保UI已渲染完成
                onLayoutTimeoutRef.current = setTimeout(() => {
                  if (!hasScrolledToCurrentItem.current && isMounted.current) {
                    forceScrollToIndex(currentIndex)
                  }
                }, 500);
                
              }
            }}
          />
        </Animated.View>
        
        {/* 内置定位按钮 */}
        {!isPositionVisible && (
          <View style={styles.locateButtonContainer} pointerEvents="box-none">
            <TouchableOpacity
              style={[
                styles.locateButton,
                scrollingState && { opacity: 0.5 } // 使用scrollingState代替isScrolling，提供更长的禁用时间
              ]}
              onPress={() => {
                // 添加额外的检查，确保滚动时不触发
                if (scrollingState || isScrolling) {
                  console.log('【定位按钮】滚动中，忽略点击');
                  return;
                }
                const currentIndex = playListRef?.current?.findIndex(item => item.radio_id ? item.mediaId === currentMediaId : item.track_id === currentTrackIdRef.current && currentTrackIdRef.current !== null) ?? -1;
                console.log('【定位按钮】当前索引:', currentIndex);
                forceScrollToIndex(currentIndex)
              }}
              activeOpacity={1}
              disabled={scrollingState} // 使用scrollingState代替isScrolling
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