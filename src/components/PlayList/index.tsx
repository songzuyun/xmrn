import React, { useContext, useState, useRef, useEffect, ReactElement, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, NativeScrollEvent, NativeSyntheticEvent, ViewToken as RNViewToken, TouchableOpacity, Platform, RefreshControl, Animated } from 'react-native';
import BigList from 'react-native-big-list';
import LinearGradient from 'react-native-linear-gradient';
import IconFont from '../../components/IconFont';
import { ThemeContext } from '../../context/themeContext';
import PlayListContext, { PlayItem } from '../../context/PlayListContext';
import PlayStatusContext, { PlayStatusContextType, PlaybackState } from '../../context/playStatusContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import PlayListItem from '../PlayListItem';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';
import { IconMap } from '../../constants/iconMap';
import PlayListRefreshContext from '../../context/playListRefreshContext';
import NativeToast from '../../specs/NativeToast';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';

// 扩展ViewToken类型，添加percentVisible属性
interface ExtendedViewToken extends RNViewToken {
  percentVisible?: number;
  item: any;
}

// 定义统一的超时时间
const LOADING_TIMEOUT = 5000;

// 辅助函数，用于从 mediaId 字符串提取 track_id
const getTrackId = (mediaId: string | undefined): string | null => {
  if (!mediaId) return null;
  // 尝试匹配两种可能的格式：/track?track_id=... 或 /track?album_id=...&track_id=...
  const match = mediaId.match(/track_id=(\d+)/);
  return match ? match[1] : null;
};

interface PlayListProps {
  backgroundColor: string;
}

// 修改防抖工具函数确保事件持久化
const debounce = (func: Function, wait: number) => {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: any[]) => {
    // 处理React合成事件
    if (args[0] && args[0].persist && args[0].nativeEvent) {
      args[0].persist(); // 防止React回收事件对象
    }
    
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => {
      func(...args);
      timeout = null;
    }, wait);
  };
};

const PlayList = ({ backgroundColor }: PlayListProps) => {
  // 获取上下文
  const theme = useContext(ThemeContext);
  const { playList } = useContext(PlayListContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const playStatus = useContext(PlayStatusContext);
  const playerPageInfoCtx = useContext(PlayerPageInfoContext);
  
  // 添加动画相关状态
  const [refreshHeaderHeight] = useState(xmCarUIShortSpace(60));
  const pullDownAnim = useRef(new Animated.Value(0)).current;
  
  const currentMediaId = pageInfo.mediaId;
  
  // 定位相关状态
  const [isListReady, setIsListReady] = useState(false);
  const [isCurrentItemVisible, setIsCurrentItemVisible] = useState(false);
  const hasScrolledToCurrentItem = useRef(false);
  const isPositioning = useRef(false);
  
  // 加载状态
  const [loadingData, setLoadingData] = useState<boolean>(false);
  
  // 所有的状态定义必须在组件顶层，且不能在条件语句中
  const [loadingMore, setLoadingMore] = useState(false);
  const [canRefresh, setCanRefresh] = useState(false);
  const [isLastItemVisible, setIsLastItemVisible] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [showRefreshHeader, setShowRefreshHeader] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [canTriggerRefresh, setCanTriggerRefresh] = useState(false);
  const [isViewRendered, setIsViewRendered] = useState(false);
  // 添加刷新锁定状态
  const [isRefreshLocked, setIsRefreshLocked] = useState(false);
  
  const initialLayoutCompleted = useRef(false);
  const playListRefreshContext = useContext(PlayListRefreshContext);
  // 所有的ref定义
  const listRef = useRef<any>(null);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null); // 添加刷新专用的超时引用
  const lastRefreshTimeRef = useRef<number>(0); // 添加最后刷新时间引用
  const lastScrollY = useRef(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const visibilityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const positioningTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const positioningResetTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const firstVisibleMediaIdRef = useRef<string | null>(null);
  const isLockingFirstVisibleMediaId = useRef<boolean>(false);
  const loadingMoreRef = useRef(false);
  const pullMoveY = useRef(0);
  const userHasScrolled = useRef(false);
  const requireManualRefresh = useRef(true);
  const didInitialRender = useRef(false);
  const hasRefreshedOnce = useRef(false);
  const shouldLocateToFirstVisibleItem = useRef(false);
  const positioningStartTimeRef = useRef<number | null>(null);
  const isRefreshingRef = useRef(false); // 添加刷新状态引用，方便在异步操作中使用
  
  // 函数引用，用于避免循环依赖
  const handleLoadMoreRef = useRef<((...args: any[]) => any) | null>(null);
  const handleRefreshRef = useRef<((...args: any[]) => any) | null>(null);
  const handleScrollRef = useRef<((...args: any[]) => any) | null>(null);
  const scrollToCurrentItemRef = useRef<(() => void) | null>(null);
  
  // 提前进行空数据检查
  const emptyPlayList = !playList;
  
  // 为不同播放需求添加ref
  const playListRef = useRef(playList);
  const currentMediaIdRef = useRef(currentMediaId);
  const lastPlayedMediaIdRef = useRef<string | null>(null);
  const isRandomPlayRef = useRef(false); // 是否随机播放模式
  const isSingleLoopRef = useRef(false); // 是否单曲循环模式
  const lastAscRef = useRef<boolean | null>(null); // 上一次的排序状态

  // 添加一个ref用于控制初次进入应用时的定位，避免多次定位
  const hasExecutedInitialPositioning = useRef(false);
  
  // 辅助函数，检查是否真的需要执行定位
  const shouldExecutePositioning = useCallback((fromSource: string) => {
    if (hasExecutedInitialPositioning.current && isCurrentItemVisible) {
      console.log(`【定位控制】${fromSource}触发的定位被跳过，因为当前项已在可视范围内`);
      return false;
    }
    
    if (isPositioning.current) {
      console.log(`【定位控制】${fromSource}触发的定位被跳过，因为另一个定位正在进行中`);
      return false;
    }
    
    console.log(`【定位控制】${fromSource}触发的定位将被执行`);
    return true;
  }, [isCurrentItemVisible, isPositioning]);
  
  // 创建可靠的强制定位函数（直接替换原有的scrollToCurrentItem逻辑）
  const forceScrollToCurrentItem = useCallback(() => {
    if (!playList || !currentMediaId) {
      console.log('【强制定位】播放列表或当前媒体ID为空，无法定位');
      return;
    }

    const currentTrackId = getTrackId(currentMediaId);
    if (!currentTrackId) {
      console.log('【强制定位】无法获取当前track_id，无法定位');
      return;
    }

    // 查找当前索引
    const currentIndex = playList.findIndex(item => getTrackId(item.mediaId) === currentTrackId);
    console.log('【强制定位】查找到当前媒体索引:', currentIndex, '，总项目数:', playList.length, '，当前track_id:', currentTrackId);

    if (currentIndex === -1) {
      console.log('【强制定位】未找到当前媒体在播放列表中的位置，无法定位');
      return;
    }

    if (!listRef.current) {
      console.log('【强制定位】列表引用不可用，无法定位');
      return;
    }

    try {
      // 重置相关状态
      isPositioning.current = false;
      
      // 清除可能存在的定时器
      if (positioningResetTimeoutRef.current) {
        clearTimeout(positioningResetTimeoutRef.current);
        positioningResetTimeoutRef.current = null;
      }
      
      if (positioningTimeoutRef.current) {
        clearTimeout(positioningTimeoutRef.current);
        positioningTimeoutRef.current = null;
      }
      
      // 设置为正在定位状态
      isPositioning.current = true;
      positioningStartTimeRef.current = new Date().getTime();
      
      console.log('【强制定位】执行强制定位到索引:', currentIndex);
      
      // 判断是否是点击下一首后的定位
      const isProbablyNextTrack = lastPlayedMediaIdRef.current && 
                                 currentMediaId !== lastPlayedMediaIdRef.current && 
                                 playList.findIndex(item => getTrackId(item.mediaId) === getTrackId(lastPlayedMediaIdRef.current || '')) === currentIndex - 1;
      
      // 如果是下一首，定位到前面几个位置，让当前项位于底部
      if (isProbablyNextTrack && currentIndex > 1) {
        console.log('【强制定位】检测到可能是下一首操作，调整定位位置让当前项位于底部');
        try {
          // 调整定位位置，使当前项位于底部
          const targetIndex = Math.max(0, currentIndex - 2); // 显示当前项的前两项
          console.log('【强制定位】定位到索引', targetIndex, '使当前项', currentIndex, '位于底部');
          
          listRef.current.scrollToIndex({
            index: targetIndex,
            animated: false,
            viewPosition: 0 // 顶部对齐，这样当前项就会在底部
          });
          
          setTimeout(() => {
            hasScrolledToCurrentItem.current = true;
            isPositioning.current = false;
            setIsCurrentItemVisible(true);
          }, 300);
          
          // 设置安全定时器，确保状态会被重置
          positioningResetTimeoutRef.current = setTimeout(() => {
            if (isPositioning.current) {
              console.log('【强制定位】超时自动重置定位状态');
              isPositioning.current = false;
            }
          }, 3000);
          
          return; // 已完成定位，提前返回
        } catch (e) {
          console.log('【强制定位】下一首底部定位失败，回退到标准定位:', e);
          // 继续执行标准定位流程
        }
      }
      
      // 标准定位流程: 尝试三种不同的定位方法，确保至少一种生效
      
      // 方法1: 使用scrollToOffset直接定位到精确位置
      try {
        const itemHeight = xmCarUIShortSpace(128); // item高度
        const offset = currentIndex * itemHeight;
        console.log('【强制定位】方法1: 直接滚动到偏移量:', offset);
        listRef.current.scrollToOffset({
          offset,
          animated: false
        });
      } catch (e) {
        console.log('【强制定位】方法1失败:', e);
      }
      
      // 短暂延迟后尝试方法2
      setTimeout(() => {
        try {
          // 方法2: 使用标准scrollToIndex且确保在可视区域
          console.log('【强制定位】方法2: 滚动到索引:', currentIndex);
          listRef.current?.scrollToIndex({
            index: currentIndex,
            animated: false,
            viewPosition: 0.1 // 尝试滚动到顶部附近位置
          });
        } catch (e) {
          console.log('【强制定位】方法2失败:', e);
        }
        
        // 再次延迟尝试方法3
        setTimeout(() => {
          try {
            // 方法3: 再次尝试定位，这次设置为居中
            console.log('【强制定位】方法3: 居中定位到索引:', currentIndex);
            listRef.current?.scrollToIndex({
              index: currentIndex,
              animated: true,
              viewPosition: 0.5 // 居中位置
            });
            
            // 定位完成，标记状态
            console.log('【强制定位】定位操作完成，重置状态标志');
            setTimeout(() => {
              hasScrolledToCurrentItem.current = true;
              isPositioning.current = false;
              setIsCurrentItemVisible(true);
              
              // 再次检查当前项是否可见
              console.log('【强制定位】检查当前项是否可见');
            }, 300);
          } catch (e) {
            console.log('【强制定位】方法3失败:', e);
            // 即使方法3失败也重置定位状态
            isPositioning.current = false;
          }
        }, 300);
      }, 100);
      
      // 安全保障：设置超时自动重置定位状态
      positioningResetTimeoutRef.current = setTimeout(() => {
        if (isPositioning.current) {
          console.log('【强制定位】超时自动重置定位状态');
          isPositioning.current = false;
        }
      }, 3000);
      
    } catch (error) {
      console.error('【强制定位】执行过程中发生错误:', error);
      // 确保出错时也重置定位状态
      isPositioning.current = false;
    }
  }, [playList, currentMediaId]);
  
  // 在BigList加载完成时强制执行一次定位
  useEffect(() => {
    if (isListReady && playList && playList.length > 0 && currentMediaId && !hasScrolledToCurrentItem.current && !isPositioning.current) {
      console.log('【强制定位】列表已准备好，自动执行强制定位!');
      
      // 延迟执行，确保UI充分渲染
      setTimeout(() => {
        if (!hasScrolledToCurrentItem.current) {
          console.log('【强制定位】执行自动定位');
          // 直接调用强制定位函数
          forceScrollToCurrentItem();
        }
      }, 500);
    }
  }, [isListReady, playList, currentMediaId, forceScrollToCurrentItem]);
  
  useEffect(() => {
    if (playListRefreshContext?.hasPre === false) {
      NativeToast.showToast("已经是第一页了")
    }
  },[playListRefreshContext?.hasPre])

  useEffect(() => {
    if (playListRefreshContext?.hasNext === false) {
      NativeToast.showToast("已经是最后一页了")
    }
  },[playListRefreshContext?.hasNext])
  // 在组件挂载时强制执行一次定位
  useEffect(() => {
    // 组件挂载后，延迟执行强制定位
    const timer = setTimeout(() => {
      if (playList && playList.length > 0 && currentMediaId && !hasScrolledToCurrentItem.current) {
        console.log('【强制定位】组件挂载后自动定位');
        // 重置定位状态以确保可以定位
        isPositioning.current = false;
        hasScrolledToCurrentItem.current = false;
        forceScrollToCurrentItem();
      }
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  // 所有的useEffect必须在组件顶层
  useEffect(() => {
    return () => {
      // 清理所有timeouts
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      if (visibilityTimeoutRef.current) {
        clearTimeout(visibilityTimeoutRef.current);
      }
      if (positioningTimeoutRef.current) {
        clearTimeout(positioningTimeoutRef.current);
      }
      if (positioningResetTimeoutRef.current) {
        clearTimeout(positioningResetTimeoutRef.current);
      }
    };
  }, []);

  // 1. 初始化useEffect - 只在组件首次渲染时执行
  useEffect(() => {
    const timerRef = setTimeout(() => {
      console.log('【播放列表】BigList加载完成');
      setIsListReady(true);
      didInitialRender.current = true;
      
      // 安卓平台初始化完成后立即允许刷新
      if (Platform.OS === 'android') {
        setTimeout(() => {
          setCanRefresh(true);
          setCanTriggerRefresh(true); // 确保安卓上可以立即触发刷新
          console.log('【播放列表】安卓平台初始化后主动设置canRefresh和canTriggerRefresh为true');
        }, 500);
      }
    }, 300);

    return () => {
      clearTimeout(timerRef);
    };
  }, []);

  // 2. 播放状态初始化和更新 - 监听播放上下文
  useEffect(() => {    
    if (playStatus && playerPageInfoCtx && playerPageInfoCtx.pageInfo) {
      const pageInfo = playerPageInfoCtx.pageInfo;
      // 根据PlayerPageInfo中isRandom属性判断播放模式
      isRandomPlayRef.current = pageInfo.isRandom === 1;
      
      // 单曲循环无法直接从上下文获取，暂时设为false
      isSingleLoopRef.current = false;
      
      console.log('【播放列表】初始化播放模式:', {
        isRandom: isRandomPlayRef.current,
        isSingleLoop: isSingleLoopRef.current,
        pageInfo
      });
    }
  }, []); // 只在组件挂载时执行一次

  // 3. 监听播放列表变化，更新引用
  useEffect(() => {
    // 更新playList引用
    playListRef.current = playList;
  }, [playList]);

  // 4. 更新所有函数引用，避免循环依赖
  useEffect(() => {
    scrollToCurrentItemRef.current = () => {
      forceScrollToCurrentItem();
    };
  }, [forceScrollToCurrentItem]);
  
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

  // 新增一个检查当前播放项是否可见的辅助函数
  const checkIsCurrentItemVisible = useCallback(() => {
    if (!playList || !currentMediaId || !listRef.current || !listRef.current.viewableItems) {
      return false;
    }
    
    const currentTrackId = getTrackId(currentMediaId);
    if (!currentTrackId) return false;
    
    // 从viewableItems中检查当前项是否可见，并且可见度超过50%
    const isVisible = listRef.current.viewableItems.some(
      (item: ExtendedViewToken) => {
        // 判断是否是当前播放项
        const isCurrentItem = getTrackId(item.item?.mediaId) === currentTrackId;
        // 判断是否可见且可见度超过50%
        const isVisibleEnough = item.isViewable && (item.percentVisible === undefined || item.percentVisible > 50);
        
        return isCurrentItem && isVisibleEnough;
      }
    );
    
    console.log('【播放列表】主动检查当前播放项可见性:', {
      currentTrackId,
      isVisible,
      viewableItemsCount: listRef.current.viewableItems.length,
      itemsWithPercentage: listRef.current.viewableItems.map((item: ExtendedViewToken) => ({
        trackId: getTrackId(item.item?.mediaId),
        isCurrentItem: getTrackId(item.item?.mediaId) === currentTrackId,
        isViewable: item.isViewable,
        percentVisible: item.percentVisible || 'unknown'
      }))
    });
    
    return isVisible;
  }, [playList, currentMediaId, getTrackId]);

  // 5. 监听当前播放项变化，处理定位逻辑
  useEffect(() => {
    // 跳过初始空值
    if (!currentMediaId) {
      return;
    }

    // 更新引用
    const previousMediaId = currentMediaIdRef.current;
    currentMediaIdRef.current = currentMediaId;
    
    // 如果是首次设置，不需要特殊处理
    if (!previousMediaId) {
      lastPlayedMediaIdRef.current = currentMediaId;
      return;
    }
    
    // 跳过空播放列表
    if (emptyPlayList) return;
    
    const currentTrackId = getTrackId(currentMediaId);
    const previousTrackId = getTrackId(previousMediaId);
        
    console.log('【播放列表】当前播放项变化:', {
      from: previousMediaId,
      to: currentMediaId,
      currentTrackId,
      previousTrackId,
      isRandomPlay: isRandomPlayRef.current,
      isSingleLoop: isSingleLoopRef.current,
      isCurrentItemVisible: isCurrentItemVisible
    });

    // 如果track_id没变，则退出
    if (currentTrackId === previousTrackId && previousTrackId !== null) {
      console.log('【播放列表】track_id未变化，不需要重新定位');
      return;
    }
    
    // 如果是单曲循环，则退出
    if (isSingleLoopRef.current) {
      console.log('【播放列表】单曲循环模式，不需要重新定位');
      return;
    }
    
    // 查找当前和上一首歌在播放列表中的索引
    const currentIndex = playList.findIndex(item => getTrackId(item.mediaId) === currentTrackId && currentTrackId !== null);
    const previousIndex = playList.findIndex(item => getTrackId(item.mediaId) === previousTrackId && previousTrackId !== null);

    console.log('【播放列表】索引对比:', {
      currentIndex,
      previousIndex,
      isCurrentItemVisible: isCurrentItemVisible
    });

    // 主动检查当前播放项是否在可视范围内，不依赖state中的值
    const actuallyVisible = checkIsCurrentItemVisible();

    // 根据不同情况处理定位
    // 如果是随机播放，则定位到新的item
    if (isRandomPlayRef.current) {
      // 只有当当前项不可见时才进行定位
      if (!actuallyVisible) {
        console.log('【播放列表】随机播放模式且当前项不可见，定位到新的item:', currentIndex);
        if (currentIndex !== -1) {
          // 重置状态
          hasScrolledToCurrentItem.current = false;
          isPositioning.current = false;
          
          // 调用强制定位函数
          forceScrollToCurrentItem();
        }
      } else {
        console.log('【播放列表】随机播放模式但当前项已在可视范围内，无需定位');
      }
      return;
    }
    
    // 顺序播放的场景：检查是否是下一首或上一首
    const isNextTrack = currentIndex === previousIndex + 1;
    const isPrevTrack = currentIndex === previousIndex - 1;
    
    if (isNextTrack) {
      console.log('【播放列表】播放下一首，检查是否需要定位');
      // 检查当前播放项是否在可视范围内
      if (actuallyVisible) {
        console.log('【播放列表】下一首在可视范围内，不需要重新定位');
        return;
      }
      
      // 如果当前播放项是列表最后一项，则定位到当前项
      if (currentIndex === playList.length - 1) {
        console.log('【播放列表】下一首是最后一项，定位到当前播放项');
        
        // 重置状态
        hasScrolledToCurrentItem.current = false;
        isPositioning.current = false;
        
        // 强制定位到当前项
        forceScrollToCurrentItem();
        return;
      }
      
      // 否则定位到可视范围的最后一个位置（第二个策略）
      console.log('【播放列表】下一首不在可视范围内，定位到可视范围的最后一个位置');
      if (listRef.current && currentIndex > 0) {
        try {
          console.log('【播放列表】尝试定位下一首，让它在可视范围的末尾位置');
          
          // 调整滚动位置，使当前项位于视图底部附近
          listRef.current.scrollToIndex({
            index: Math.max(0, currentIndex - 2), // 显示当前项前面的2项
            animated: false,
            viewPosition: 0 // 顶部对齐
          });
          
          // 设置标志
          hasScrolledToCurrentItem.current = true;
          
          // 延迟设置可见状态，并再次主动检查确认
          setTimeout(() => {
            const isReallyVisible = checkIsCurrentItemVisible();
            console.log('【播放列表】延迟检查下一首是否真的可见:', isReallyVisible);
            setIsCurrentItemVisible(isReallyVisible);
            
            // 如果依然不可见，尝试最后一次强制定位
            if (!isReallyVisible) {
              console.log('【播放列表】下一首依然不可见，尝试强制定位');
              hasScrolledToCurrentItem.current = false;
              isPositioning.current = false;
              forceScrollToCurrentItem();
            }
          }, 300);
        } catch (error) {
          console.error('【播放列表】下一首定位失败:', error);
          
          // 如果失败，回退到直接定位
          hasScrolledToCurrentItem.current = false;
          isPositioning.current = false;
          forceScrollToCurrentItem();
        }
      }
      return;
    }
    
    if (isPrevTrack) {
      console.log('【播放列表】播放上一首，检查是否需要定位');
      
      // 如果上一首在可视范围内，不需要定位
      if (actuallyVisible) {
        console.log('【播放列表】上一首在可视范围内，不需要重新定位');
        return;
      }
      
      console.log('【播放列表】上一首不在可视范围内，直接定位到当前播放项');
      
      // 重置状态
      hasScrolledToCurrentItem.current = false;
      isPositioning.current = false;
      
      // 调用强制定位函数
      forceScrollToCurrentItem();
      return;
    }
    
    // 对于其他情况（如跳跃播放），直接定位到当前播放项
    console.log('【播放列表】其他播放情况，定位到当前播放项');
    if (currentIndex !== -1) {
      // 重置状态
      hasScrolledToCurrentItem.current = false;
      isPositioning.current = false;
      
      // 调用强制定位函数
      forceScrollToCurrentItem();
    }
    
    // 更新上一次播放的媒体ID
    lastPlayedMediaIdRef.current = currentMediaId;
  }, [currentMediaId, isCurrentItemVisible, forceScrollToCurrentItem]);

  // 6. 监听isListReady变化，处理初始化定位
  useEffect(() => {
    if (!isListReady || emptyPlayList || !currentMediaId || hasScrolledToCurrentItem.current || hasExecutedInitialPositioning.current) {
      return;
    }
    
    console.log('【播放列表】列表已准备好，开始初始定位:', {
        currentMediaId,
        totalItems: playList?.length,
      isListReady,
      hasExecutedInitial: hasExecutedInitialPositioning.current
    });
    
    // 标记已执行初始定位
    hasExecutedInitialPositioning.current = true;
    
    // 直接调用scrollToCurrentItem
    setTimeout(() => {
      if (shouldExecutePositioning('初始化')) {
        console.log('【播放列表】执行初始化定位');
        hasScrolledToCurrentItem.current = false;
        isPositioning.current = false;
        forceScrollToCurrentItem();
      }
    }, 100);
  }, [isListReady, forceScrollToCurrentItem, shouldExecutePositioning]);

  // 7. 监听播放列表顺序变化
  useEffect(() => {
    if (emptyPlayList || !currentMediaId) return;
    
    // 只在isAsc真的发生变化时才执行
    if (lastAscRef.current !== pageInfo.isAsc) {
      console.log('【播放列表】列表顺序变化，检查是否需要重新定位:', {
        prevIsAsc: lastAscRef.current,
        newIsAsc: pageInfo.isAsc
      });
      
      // 更新引用
      lastAscRef.current = pageInfo.isAsc;
      
      if (shouldExecutePositioning('顺序变化')) {
      // 重新定位时，重置状态
      hasScrolledToCurrentItem.current = false;
        isPositioning.current = false;
        
        // 执行强制定位
        forceScrollToCurrentItem();
      }
    }
  }, [pageInfo.isAsc, forceScrollToCurrentItem, shouldExecutePositioning]);
  
  // 8. 新增监听playList加载完成后的定位逻辑
  useEffect(() => {
    // 避免初始化时重复触发
    if (hasExecutedInitialPositioning.current) {
      // 需要确认playlist真的发生了变化
      if (playListRef.current !== playList && playList && playList.length > 0 && currentMediaId) {
        console.log('【播放列表】数据加载完成，检查是否需要定位:', {
          currentMediaId,
          playListLength: playList.length,
          prevLength: playListRef.current?.length,
          isCurrentItemVisible: isCurrentItemVisible
        });
        
        // 更新引用以便下次比较
        playListRef.current = playList;
        
        // 只有当当前项不可见时，或播放列表长度发生明显变化时，才执行定位
        if (!isCurrentItemVisible || (playListRef.current?.length !== playList.length)) {
          if (shouldExecutePositioning('播放列表变化')) {
            // 延迟执行，确保BigList渲染完成
            setTimeout(() => {
              // 重置定位状态
              hasScrolledToCurrentItem.current = false;
              isPositioning.current = false;
              
              // 执行定位
              forceScrollToCurrentItem();
            }, 200);
          }
        }
      }
    }
  }, [playList, currentMediaId, forceScrollToCurrentItem, isCurrentItemVisible, shouldExecutePositioning]);

  // 9. 监听isCurrentItemVisible变化，控制定位按钮的显示
  useEffect(() => {
    // 将可见状态记录在内部状态中
    if (isCurrentItemVisible !== null) {
      console.log('【播放列表】更新isCurrentItemVisible:', isCurrentItemVisible);
    }
  }, [isCurrentItemVisible]);
  
  // 在BigList渲染完成后触发初始定位
  useEffect(() => {
    if (isListReady && playList && playList.length > 0 && currentMediaId && isViewRendered && !hasScrolledToCurrentItem.current) {
      console.log('【定位】初始化定位条件已满足，延迟执行定位');
      
      // 设置一个标记，避免重复执行初始定位
      const isInitialPositioning = !hasScrolledToCurrentItem.current && !isPositioning.current;
      
      // 强制重置定位状态，确保可以执行初始定位
      isPositioning.current = false;
      
      const timeoutId = setTimeout(() => {
        if (isInitialPositioning) {
          console.log('【定位】执行初始定位，强制设置isPositioning为false');
          
          // 确保可以执行定位
          if (positioningResetTimeoutRef.current) {
            clearTimeout(positioningResetTimeoutRef.current);
          }
          
          if (scrollToCurrentItemRef && scrollToCurrentItemRef.current) {
            scrollToCurrentItemRef.current();
          }
        }
      }, 500);
      
      return () => clearTimeout(timeoutId);
    }
  }, [isListReady, playList, currentMediaId, isViewRendered]);

  // 处理组件渲染完成
  const handleComponentLayout = useCallback(() => {
    if (!initialLayoutCompleted.current) {
      console.log('【定位】组件初始布局完成');
      initialLayoutCompleted.current = true;
      setIsViewRendered(true);
    }
  }, []);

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
          if (didInitialRender.current) {
            // 如果下拉距离超过阈值，显示刷新头部
            if (pullMoveY.current > 8 && !showRefreshHeader && !isRefreshing && !loadingMore && !isRefreshLocked) {
              setShowRefreshHeader(true);
            }
            
            // 如果正在下拉且达到触发条件，则触发刷新
            const triggerThreshold = 15;
            
            // 只有当下拉距离超过阈值时才触发刷新，并确保只触发一次
            if (pullMoveY.current > triggerThreshold && !isRefreshing && !loadingMore && !isRefreshLocked) {
              if (!canTriggerRefresh) {
                setCanTriggerRefresh(true);
              }
              
              // 延迟一小段时间，确保canTriggerRefresh状态已更新
              setTimeout(() => {
                if (!isRefreshing && !loadingMore && !isRefreshLocked && handleRefreshRef.current) {
                  handleRefreshRef.current();
                }
              }, 50);
            }
          }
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
  }, [debouncedScroll]);

  // 上拉加载更多处理函数
  const handleLoadMore = useCallback(async () => {
    if (loadingMoreRef.current) {
      console.log('【上拉加载】正在加载中，忽略重复请求');
      return;
    }
    
    // 判断是否已经是最后一页
    if (playListRefreshContext?.hasNext === false) {
      console.log('【上拉加载】已经是最后一页，退出');
      NativeToast.showToast("已经是最后一页了");
      return;
    }
    
    console.log('【上拉加载】开始获取下一页');
    try {
      console.log('【上拉加载】设置loadingMore为true');
      loadingMoreRef.current = true;
      setLoadingMore(true);
      
      // 锁定第一个可见项，防止加载过程中更新
      isLockingFirstVisibleMediaId.current = true;
      
      // 记录当前第一个可见项
      if (firstVisibleMediaIdRef.current && playList) {
        const firstVisibleItem = playList.find(item => item.mediaId === firstVisibleMediaIdRef.current);
        console.log('【上拉加载】记录当前第一个可见项:', {
          mediaId: firstVisibleMediaIdRef.current,
          item: firstVisibleItem,
          loadingMore: true
        });
        
        // 标记需要定位到第一个可见项
        shouldLocateToFirstVisibleItem.current = true;
      }
      
      // 调用加载API
      await NativeRNAudioPlayer.refreshList(true);
      
      // 数据返回后立即重置状态
      console.log('【上拉加载】数据已返回，重置加载状态');
      loadingMoreRef.current = false;
      setLoadingMore(false);
      // 解锁第一个可见项
      isLockingFirstVisibleMediaId.current = false;
      
      // 清除可能已设置的超时定时器
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }
      
      // 如果当前播放项是最后一个，强制设置为可见
      if (playList && currentMediaId) {
        const currentTrackId = getTrackId(currentMediaId);
        const currentIndex = playList.findIndex(item => getTrackId(item.mediaId) === currentTrackId && currentTrackId !== null);
        if (currentIndex === playList.length - 1) {
          console.log('【上拉加载】当前播放项是最后一个，强制设置为可见');
          setIsCurrentItemVisible(true);
        }
      }
      
      // 仍然设置一个安全超时，以防数据返回但UI没有更新
      loadingTimeoutRef.current = setTimeout(() => {
        console.log('【上拉加载】安全超时触发，确保加载状态已重置');
        if (loadingMoreRef.current) {
          loadingMoreRef.current = false;
          setLoadingMore(false);
          isLockingFirstVisibleMediaId.current = false;
        }
        loadingTimeoutRef.current = null;
      }, LOADING_TIMEOUT);
      
    } catch (error) {
      console.log('【上拉加载】获取数据失败，设置loadingMore为false:', error);
      loadingMoreRef.current = false;
      setLoadingMore(false);
      // 解锁第一个可见项
      isLockingFirstVisibleMediaId.current = false;
      // 重置标记
      shouldLocateToFirstVisibleItem.current = false;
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
      console.log('【触摸事件】触摸开始，位置:', touchStartY.current);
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
      
      console.log('【触摸事件】下拉中，距离:', pullDistance, '阻尼后距离:', dampedDistance);
      
      // 如果下拉距离超过阈值（非常小的阈值，刚好能显示刷新头部），显示刷新头部并立即触发刷新
      if (pullDistance > 5 && !showRefreshHeader && !isRefreshing && !loadingMore && !isRefreshLocked) {
        console.log('【触摸事件】显示刷新头部并立即触发刷新');
        setShowRefreshHeader(true);
        // 确保可以刷新
        setCanRefresh(true);
        setCanTriggerRefresh(true);
        
        // 立即触发刷新功能
        if (handleRefreshRef.current) {
          console.log('【触摸事件】直接触发刷新函数');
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
    
    console.log('【触摸事件】触摸结束，下拉距离:', pullDistance);
    
    // 重置触摸状态
    touchingList.current = false;
    touchStartY.current = 0;
    
    // 如果已经在刷新中，不做任何处理
    if (isRefreshing || loadingMore || isRefreshLocked) {
      console.log('【触摸事件】已在刷新中或锁定状态，不重复触发');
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
    console.log('【触摸事件】执行回弹动画');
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
    });
    
  }, [pullDownAnim]);

  // 修改handleRefresh函数，确保在刷新完成后正确回弹
  const handleRefresh = useCallback(async () => {
    console.log('【下拉刷新】准备执行刷新，当前状态:', {
      isRefreshing,
      isRefreshingRef: isRefreshingRef.current,
      loadingMore,
      loadingMoreRef: loadingMoreRef.current,
      isRefreshLocked,
      canTriggerRefresh,
      canRefresh
    });
    
    // 防止重复触发刷新
    if (loadingMore || isRefreshingRef.current || isRefreshLocked) {
      console.log('【下拉刷新】已经在刷新中或处于锁定状态，忽略重复请求');
      // 即使忽略刷新请求，也应该执行回弹动画
      performSnapbackAnimation();
      return;
    }
    console.log('【下拉刷新】playListRefreshContext', playListRefreshContext);
    // 判断是否已经是第一页
    if (playListRefreshContext?.hasPre === false) {
      console.log('【下拉刷新】已经是第一页，退出');
      NativeToast.showToast("已经是第一页了");
      performSnapbackAnimation();
      return;
    }
    
    console.log('【下拉刷新】开始执行刷新流程');
    
    // 保持刷新头部展示的位置
    pullDownAnim.setValue(refreshHeaderHeight);
    
    // 设置刷新状态和锁定
    isRefreshingRef.current = true;
    lastRefreshTimeRef.current = Date.now();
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
      console.log('【下拉刷新】调用刷新API: NativeRNAudioPlayer.refreshList(false)');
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
      console.log('【下拉刷新】刷新完成，执行回弹动画');
      performSnapbackAnimation();
      
      // 清除可能已设置的超时定时器
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
      
      // 延迟解锁刷新功能
      setTimeout(() => {
        console.log('【下拉刷新】刷新冷却期结束，解除刷新锁定');
        setIsRefreshLocked(false);
        setCanTriggerRefresh(true);
        setShowRefreshHeader(false);
      }, 2000);
      
    } catch (error) {
      console.log('【下拉刷新】刷新流程出现异常:', error);
      
      // 重置所有状态
      loadingMoreRef.current = false;
      setLoadingMore(false);
      setIsRefreshing(false);
      isLockingFirstVisibleMediaId.current = false;
      isRefreshingRef.current = false;
      
      // 执行回弹动画
      performSnapbackAnimation();
      
      // 失败后延迟解锁
      setTimeout(() => {
        console.log('【下拉刷新】失败后冷却期结束，解除刷新锁定');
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
    return <PlayListItem item={item} currentMediaId={currentMediaId || ''} />;
  }, [currentMediaId]);

  // 优化可见项变化处理函数
  const handleViewableItemsChanged = useCallback(({ viewableItems, changed }: { viewableItems: ExtendedViewToken[], changed: ExtendedViewToken[] }) => {
    // 跳过空播放列表
    if (emptyPlayList) return;
    
    // 减少状态更新，只有在条件合适时才处理

    // 更新首个可见项
    if (!isLockingFirstVisibleMediaId.current && viewableItems.length > 0) {
      // 更新首个可见项，要求至少50%可见
      const firstVisibleItem = viewableItems.find(item => 
        item.isViewable && (item.percentVisible === undefined || item.percentVisible > 50)
      );
      
      if (firstVisibleItem && firstVisibleItem.item) {
        firstVisibleMediaIdRef.current = firstVisibleItem.item.mediaId;
      }
    }

    // 检查当前播放项是否在可视范围内
    if (currentMediaId) {
      const currentTrackId = getTrackId(currentMediaId);
      
      // 明确检查当前播放项是否在可视范围内，且可见度超过50%
      const isVisible = viewableItems.some(
        (item) => getTrackId(item.item?.mediaId) === currentTrackId && 
                 currentTrackId !== null && 
                 item.isViewable &&
                 (item.percentVisible === undefined || item.percentVisible > 50)
      );
      
      // 只有当可见性发生真正变化时才更新状态
      if (isVisible !== isCurrentItemVisible) {
        setIsCurrentItemVisible(isVisible);
      }
    }

    // 检查第一个item是否在可视范围内，且可见度超过50%
    const isFirstItemVisible = viewableItems.some(
      (item) => item.index === 0 && 
               item.isViewable && 
               (item.percentVisible === undefined || item.percentVisible > 50)
    );
    
    // 只有在初始渲染完成后且状态真正变化时才处理刷新逻辑
    if (didInitialRender.current && !isPositioning.current) {
      // 状态需要变化时才更新canRefresh
      if (isFirstItemVisible !== canRefresh) {
        setCanRefresh(isFirstItemVisible);
        
        // 如果第一个item可见且用户已滚动，设置为可触发刷新状态
        if (isFirstItemVisible && (userHasScrolled.current || lastScrollY.current === 0)) {
          setCanTriggerRefresh(true);
        }
      } 
      // 即使状态没变，只要第一个item可见且用户已滚动，也应允许刷新
      else if (isFirstItemVisible && userHasScrolled.current && !canTriggerRefresh) {
        setCanTriggerRefresh(true);
      }
    }

    // 检查最后一个item是否在可视范围内
    const isLastItem = viewableItems.some(
      (item) => item.index === (playList?.length || 0) - 1 && 
               item.isViewable && 
               (item.percentVisible === undefined || item.percentVisible > 50)
    );
    
    // 只有当状态真正变化时才更新
    if (!isPositioning.current && isLastItem !== isLastItemVisible) {
      setIsLastItemVisible(isLastItem);
      // 当最后一项变为可见且未加载更多时，触发加载
      if (isLastItem && !loadingMore && handleLoadMoreRef.current) {
        handleLoadMoreRef.current();
      }
    }
  }, [ 
    emptyPlayList,
    currentMediaId, 
    isCurrentItemVisible,
    canRefresh,
    canTriggerRefresh,
    isLastItemVisible,
    loadingMore,
    playList?.length
  ]);

  // 渲染底部加载更多指示器
  const renderFooter = useCallback((): ReactElement => {
    const shouldShowLoading = loadingMore && !canRefresh;
    console.log('【上拉加载】Footer渲染状态:', {
      isLastItemVisible,
      loadingMore,
      canRefresh,
      shouldShowLoading
    });

    if (!shouldShowLoading) {
      const isNearEnd = playList && playList.length > 10;
      // 没有加载时显示可点击的"加载更多"按钮
      if (isNearEnd && isLastItemVisible) {
        return (
          <TouchableOpacity 
            style={[styles.loadingFooter, { 
              height: xmCarUIShortSpace(60), 
              paddingVertical: xmCarUIShortSpace(8),
              backgroundColor: 'transparent'
            }]}
            activeOpacity={0.6}
            disabled={loadingMore}
            onPress={() => {
              if (!loadingMore) {
                console.log('【上拉加载】点击加载更多按钮');
                if (handleLoadMoreRef.current) {
                  handleLoadMoreRef.current();
                }
              }
            }}
          >
            <Text style={[styles.loadingText, { 
              fontSize: xmCarUIShortFont(14), 
              marginLeft: xmCarUIShortSpace(8), 
              color: theme.textColor 
            }]}>
              点击加载更多
            </Text>
          </TouchableOpacity>
        );
      }
      return <View />; // 返回空View而不是null
    }

    return (
      <View style={[styles.loadingFooter, { height: xmCarUIShortSpace(60), paddingVertical: xmCarUIShortSpace(8) }]}>
        <ActivityIndicator size="small" color={theme.textColor} />
        <Text style={[styles.loadingText, { fontSize: xmCarUIShortFont(14), marginLeft: xmCarUIShortSpace(8), color: theme.textColor }]}>
          正在加载下一页...
        </Text>
      </View>
    );
  }, [loadingMore, canRefresh, isLastItemVisible, playList, theme.textColor, handleLoadMoreRef]);

  // 更新所有函数引用
  useEffect(() => {
    handleLoadMoreRef.current = handleLoadMore;
  }, [handleLoadMore]);
  
  useEffect(() => {
    handleRefreshRef.current = handleRefresh;
  }, [handleRefresh]);
  
  useEffect(() => {
    handleScrollRef.current = handleScroll;
  }, [handleScroll]);

  // 如果playList为空，提前返回
  if (emptyPlayList) {
    return null;
  }

  // 渲染时也打印状态
  console.log('【播放列表】渲染:', {
    isListReady,
    hasScrolled: hasScrolledToCurrentItem.current,
    isCurrentItemVisible: isCurrentItemVisible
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
            keyExtractor={(item) => `${item.mediaId}-${item.orderNum}`}
            showsVerticalScrollIndicator={false}
            bounces={true}
            alwaysBounceVertical={true}
            onScroll={handleScroll}
            scrollEventThrottle={16} // 降低节流时间，提高滚动事件处理频率
            footerHeight={loadingMore && !canRefresh ? xmCarUIShortSpace(60) : 0}
            renderFooter={renderFooter}
            headerHeight={0}
            renderHeader={() => <View />}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.2}
            onLayout={() => {
              console.log('【强制定位】BigList布局完成');
              setIsListReady(true);
              
              // 布局完成后延迟执行强制定位
              if (!hasScrolledToCurrentItem.current && playList && playList.length > 0) {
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
                
                setTimeout(() => {
                  if (!hasScrolledToCurrentItem.current) {
                    forceScrollToCurrentItem();
                  }
                }, 500);
              }
            }}
          />
        </Animated.View>
        
        {/* 内置定位按钮 */}
        {!isCurrentItemVisible && (
          <View style={styles.locateButtonContainer} pointerEvents="box-none">
            <TouchableOpacity
              style={styles.locateButton}
              onPress={() => forceScrollToCurrentItem()}
              activeOpacity={1}
            >
              <IconFont 
                iconName={IconMap.aim}
                style={styles.locateButtonIcon}
              />
            </TouchableOpacity>
          </View>
        )}
        
        <LinearGradient
          style={[styles.gradient, { height: xmCarUIShortSpace(100) }]}
          colors={['transparent', backgroundColor]}
          locations={[0, 1]}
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