import React, { useContext, useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { View, StyleSheet, Animated, ActivityIndicator, Text, NativeScrollEvent, NativeSyntheticEvent, ViewToken, TouchableOpacity, NativeModules } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import LinearGradient from 'react-native-linear-gradient';
import IconFont from '../../components/IconFont';
import { ThemeContext } from '../../context/themeContext';
import PlayListContext from '../../context/PlayListContext';
import PlayStatusContext from '../../context/playStatusContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import { usePlayListLocate } from '../../context/PlayListLocateContext';
import PlayListItem from '../PlayListItem';
import PullToRefresh from '../PullToRefresh';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';

// 定义统一的超时时间
const LOADING_TIMEOUT = 5000;

// 辅助函数，用于从 mediaId 字符串提取 track_id
const getTrackId = (mediaId: string | undefined): string | null => {
  if (!mediaId) return null;
  // 尝试匹配两种可能的格式：/track?track_id=... 或 /track?album_id=...&track_id=...
  const match = mediaId.match(/track_id=(\d+)/);
  return match ? match[1] : null;
};

export interface PlayListRef {
  scrollToCurrentItem: () => void;
}

interface PlayListProps {
  backgroundColor: string;
}

const PlayList = forwardRef<PlayListRef, PlayListProps>(({ backgroundColor }, ref) => {
  const theme = useContext(ThemeContext);
  const { playList } = useContext(PlayListContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const currentMediaId = pageInfo.mediaId;
  const { 
    isListReady, 
    setIsListReady,
    isCurrentItemVisible,
    setIsCurrentItemVisible,
    hasScrolledToCurrentItem,
    isPositioning,
    scrollToCurrentItem 
  } = usePlayListLocate();
  const [loadingMore, setLoadingMore] = useState(false);
  const [canRefresh, setCanRefresh] = useState(false);
  const [isLastItemVisible, setIsLastItemVisible] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const listRef = useRef<FlashList<any>>(null);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastScrollY = useRef(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const visibilityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const positioningTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const firstVisibleMediaIdRef = useRef<string | null>(null);
  const isLockingFirstVisibleMediaId = useRef<boolean>(false);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    return () => {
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
    };
  }, []);

  useImperativeHandle(ref, () => ({
    scrollToCurrentItem: () => {
      if (playList && currentMediaId) {
        const currentTrackId = getTrackId(currentMediaId);
        const currentIndex = playList.findIndex(item => getTrackId(item.mediaId) === currentTrackId && currentTrackId !== null);
        
        console.log('【定位】开始定位到当前播放项:', {
          currentTrackId,
          currentIndex,
          currentMediaId,
          isPositioning: isPositioning.current
        });

        if (currentIndex !== -1) {
          isPositioning.current = true;
          listRef.current?.scrollToIndex({
            index: currentIndex,
            animated: false
          });
          
          // 设置定位完成的延时器
          if (positioningTimeoutRef.current) {
            clearTimeout(positioningTimeoutRef.current);
          }
          positioningTimeoutRef.current = setTimeout(() => {
            console.log('【定位】定位完成，更新状态');
            isPositioning.current = false;
            hasScrolledToCurrentItem.current = true;
            // 主动触发一次可见性判断
            if (playList && currentMediaId) {
              const currentTrackId = getTrackId(currentMediaId);
              const currentIndex = playList.findIndex(item => getTrackId(item.mediaId) === currentTrackId && currentTrackId !== null);
              if (currentIndex !== -1) {
                setIsCurrentItemVisible(true);
              }
            }
          }, 100);
        }
      }
    }
  }));

  const handleViewableItemsChanged = ({ viewableItems }: { viewableItems: ViewToken[]; changed: ViewToken[] }) => {
    const currentTrackId = getTrackId(currentMediaId);
    console.log('【定位按钮LOG】currentMediaId:', currentMediaId);
    console.log('【定位按钮LOG】currentTrackId:', currentTrackId);
    console.log('【定位按钮LOG】viewableItems:', viewableItems.map(item => ({
      index: item.index,
      mediaId: item.item?.mediaId,
      trackId: getTrackId(item.item?.mediaId),
      isViewable: item.isViewable
    })));
    console.log('【定位按钮LOG】isCurrentItemVisible:', isCurrentItemVisible);

    console.log('【播放列表】可见items变化:', {
      viewableItems: viewableItems.map(item => ({
        index: item.index,
        mediaId: item.item?.mediaId,
        isViewable: item.isViewable
      })),
      currentMediaId,
      hasScrolled: hasScrolledToCurrentItem.current,
      isListReady,
      isCurrentItemVisible
    });

    const isFirstItemVisible = viewableItems.some(
      (item) => item.index === 0 && item.isViewable
    );
    if (!isPositioning.current && isFirstItemVisible !== canRefresh) {
      setCanRefresh(isFirstItemVisible);
    }

    const isLastItem = viewableItems.some(
      (item) => item.index === (playList?.length || 0) - 1 && item.isViewable
    );
    if (!isPositioning.current && isLastItem !== isLastItemVisible) {
      setIsLastItemVisible(isLastItem);
      if (isLastItem && !loadingMore) {
        console.log('【上拉加载】触发加载下一页');
        handleLoadMore();
      }
    }

    const isVisible = viewableItems.some(
      (item) => getTrackId(item.item?.mediaId) === currentTrackId && currentTrackId !== null && item.isViewable
    );

    // 新增详细log
    console.log('【播放列表】当前item可见性判断:', {
      currentTrackId,
      isVisible,
      currentMediaId,
      viewableItems: viewableItems.map(item => ({
        index: item.index,
        mediaId: item.item?.mediaId,
        isViewable: item.isViewable
      })),
      hasScrolled: hasScrolledToCurrentItem.current,
      isPositioning: isPositioning.current,
      prevIsCurrentItemVisible: isCurrentItemVisible
    });

    if (hasScrolledToCurrentItem.current && !isPositioning.current) {
      console.log('【播放列表】更新当前item可见性:', {
        isVisible,
        currentMediaId,
        prevState: isCurrentItemVisible,
        viewableItems: viewableItems.map(item => item.item?.mediaId),
        hasScrolled: hasScrolledToCurrentItem.current,
        isListReady
      });

      if (playList && currentMediaId) {
        const currentTrackId = getTrackId(currentMediaId);
        const currentIndex = playList.findIndex(item => getTrackId(item.mediaId) === currentTrackId && currentTrackId !== null);
        if (currentIndex === playList.length - 1 && isLastItem) {
          console.log('【播放列表】当前播放项是最后一个且可见，强制设置isCurrentItemVisible为true');
          setIsCurrentItemVisible(true);
          return;
        }
      }
      if (isVisible !== isCurrentItemVisible) {
        console.log('【播放列表】设置isCurrentItemVisible:', { from: isCurrentItemVisible, to: isVisible });
        setIsCurrentItemVisible(isVisible);
      }
    }

    // 新增log：打印所有播放列表item
    if (playList && playList.length > 0) {
      console.log('【定位按钮LOG】playList所有item:', playList.map((item, idx) => ({
        index: idx,
        mediaId: item.mediaId,
        trackId: getTrackId(item.mediaId)
      })));
      if (viewableItems.length > 0) {
        const firstViewable = viewableItems[0];
        const firstPlayList = playList[0];
        console.log('【定位按钮LOG】viewableItems第一个item:', {
          index: firstViewable.index,
          mediaId: firstViewable.item?.mediaId,
          trackId: getTrackId(firstViewable.item?.mediaId),
          isViewable: firstViewable.isViewable
        });
        console.log('【定位按钮LOG】playList第一个item:', {
          index: 0,
          mediaId: firstPlayList.mediaId,
          trackId: getTrackId(firstPlayList.mediaId)
        });
      }
    }

    // 新增log：打印所有viewableItems的index
    console.log('【定位按钮LOG】viewableItems所有index:', viewableItems.map(item => item.index));

    // 更新第一个可见项的mediaId
    if (viewableItems.length > 0 && !isLockingFirstVisibleMediaId.current) {
      const prevFirstVisibleMediaId = firstVisibleMediaIdRef.current;
      firstVisibleMediaIdRef.current = viewableItems[0].item?.mediaId || null;
      console.log('【播放列表】更新第一个可见项mediaId:', {
        prevMediaId: prevFirstVisibleMediaId,
        newMediaId: firstVisibleMediaIdRef.current,
        isPositioning: isPositioning.current,
        isScrolling: isScrolling,
        hasScrolled: hasScrolledToCurrentItem.current,
        isLocking: isLockingFirstVisibleMediaId.current
      });
    }
  };

  // 监听列表是否准备好和播放列表数据变化
  useEffect(() => {
    if (isListReady && playList && currentMediaId && !hasScrolledToCurrentItem.current) {
      console.log('【播放列表】列表已准备好，开始定位:', {
        currentMediaId,
        totalItems: playList?.length,
        isListReady
      });
      scrollToCurrentItem();
    }
  }, [isListReady, playList, currentMediaId]);

  // 监听列表顺序变化（从旧到新按钮点击）
  useEffect(() => {
    if (playList && currentMediaId) {
      console.log('【播放列表】列表顺序变化，重新定位:', {
        currentMediaId,
        isAsc: pageInfo.isAsc
      });
      // 重新定位时，重置状态
      hasScrolledToCurrentItem.current = false;
      isPositioning.current = true;
      setIsCurrentItemVisible(true);
      scrollToCurrentItem();
    }
  }, [pageInfo.isAsc]);

  // 监听播放列表数据变化
  useEffect(() => {
    if (!playList || !isListReady) return;

    console.log('【播放列表】数据变化，检查滚动位置:', {
      loadingMore: loadingMoreRef.current,
      firstVisibleMediaId: firstVisibleMediaIdRef.current,
      currentMediaId,
      playListLength: playList.length
    });

    // 如果是下拉刷新，优先滚动到之前记录的第一个可见项
    if (loadingMoreRef.current && firstVisibleMediaIdRef.current) {
      const newIndex = playList.findIndex(item => item.mediaId === firstVisibleMediaIdRef.current);
      console.log('【播放列表】尝试滚动到之前的位置:', {
        targetMediaId: firstVisibleMediaIdRef.current,
        foundIndex: newIndex,
        loadingMore: loadingMoreRef.current,
        playListItems: playList.map(item => item.mediaId)
      });
      if (newIndex !== -1) {
        console.log('【播放列表】找到之前的位置，准备滚动:', newIndex);
        // 延迟执行滚动，确保列表已准备好
        if (listRef.current) {
          listRef.current.scrollToIndex({
            index: newIndex,
            animated: false
          });
        }
        if (loadingTimeoutRef.current) {
          clearTimeout(loadingTimeoutRef.current);
          loadingTimeoutRef.current = null;
          console.log('【播放列表】数据变化，清除loading状态');
          loadingMoreRef.current = false;
          setLoadingMore(false);
        }
        return;
      } else {
        console.log('【播放列表】未找到之前的位置，将尝试滚动到当前播放项');
      }
    } else {
      console.log('【播放列表】不满足滚动到之前位置的条件:', {
        loadingMore: loadingMoreRef.current,
        hasFirstVisibleMediaId: !!firstVisibleMediaIdRef.current
      });
    }

    // 如果不是下拉刷新，或者没有找到之前记录的位置，则滚动到当前播放项
    if (currentMediaId) {
      const currentTrackId = getTrackId(currentMediaId);
      const currentIndex = playList.findIndex(item => getTrackId(item.mediaId) === currentTrackId && currentTrackId !== null);
      console.log('【播放列表】尝试滚动到当前播放项:', {
        currentMediaId,
        currentTrackId,
        foundIndex: currentIndex,
        loadingMore: loadingMoreRef.current,
        playListItems: playList.map(item => item.mediaId)
      });
      if (currentIndex !== -1) {
        console.log('【播放列表】找到当前播放项，准备滚动:', currentIndex);
        // 延迟执行滚动，确保列表已准备好
        if (listRef.current) {
          listRef.current.scrollToIndex({
            index: currentIndex,
            animated: false
          });
        }
      }
    }
  }, [playList, currentMediaId, isListReady]);

  // 监听当前播放项变化
  useEffect(() => {
    if (playList && currentMediaId && isListReady) {
      const currentTrackId = getTrackId(currentMediaId);
      const currentIndex = playList.findIndex(item => getTrackId(item.mediaId) === currentTrackId && currentTrackId !== null);
      console.log('【播放列表】当前播放项变化，检查是否需要重新定位:', {
        currentMediaId,
        currentIndex,
        totalItems: playList?.length,
        hasScrolled: hasScrolledToCurrentItem.current
      });

      // 如果当前播放项在列表中，则重新定位
      if (currentIndex !== -1) {
        setIsCurrentItemVisible(null);
        hasScrolledToCurrentItem.current = false;
        scrollToCurrentItem();
      }
    }
  }, [currentMediaId]);

  // 新增: 监听 currentMediaId 变化并打印
  useEffect(() => {
    console.log('【播放列表】Context中的currentMediaId变化:', currentMediaId);
  }, [currentMediaId]);

  if (!playList) {
    return null;
  }

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentY = event.nativeEvent.contentOffset.y;
    
    // 标记正在滚动
    if (!isScrolling) {
      setIsScrolling(true);
    }
    
    // 清除之前的定时器
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    // 设置新的定时器，滚动停止后再处理
    scrollTimeoutRef.current = setTimeout(() => {
      console.log('【播放列表】滚动停止');
      setIsScrolling(false);
      scrollTimeoutRef.current = null;
    }, 150);

    const isScrollingUp = currentY > lastScrollY.current;
    lastScrollY.current = currentY;
    
    if (isLastItemVisible && isScrollingUp && !loadingMore) {
      const contentHeight = event.nativeEvent.contentSize.height;
      const scrollViewHeight = event.nativeEvent.layoutMeasurement.height;
      const scrollOffset = currentY;
      const triggerPosition = contentHeight - scrollViewHeight * 1.2;
      
      if (scrollOffset > triggerPosition) {
        console.log('【上拉加载】触发加载下一页');
        handleLoadMore();
      }
    }
  };

  const handleRefresh = async () => {
    if (!canRefresh) return;
    
    console.log('【下拉刷新】开始获取上一页');
    try {
      console.log('【下拉刷新】设置loadingMore为true');
      loadingMoreRef.current = true;
      setLoadingMore(true);
      // 记录当前第一个可见项
      if (firstVisibleMediaIdRef.current && playList) {
        const firstVisibleItem = playList.find(item => item.mediaId === firstVisibleMediaIdRef.current);
        console.log('【下拉刷新】记录当前第一个可见项:', {
          mediaId: firstVisibleMediaIdRef.current,
          item: firstVisibleItem,
          loadingMore: true
        });
      }
      await NativeModules.RNAudioPlayer.refreshList(false);
      
      // 如果播放列表没有变化，等待超时后再隐藏loading
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
      
      loadingTimeoutRef.current = setTimeout(() => {
        console.log('【下拉刷新】超时，设置loadingMore为false');
        loadingMoreRef.current = false;
        setLoadingMore(false);
        loadingTimeoutRef.current = null;
      }, LOADING_TIMEOUT);
    } catch (error) {
      console.log('【下拉刷新】获取数据失败，设置loadingMore为false:', error);
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  };

  const handleLoadMore = async () => {
    if (loadingMoreRef.current) {
      console.log('【上拉加载】正在加载中，忽略重复请求');
      return;
    }
    
    console.log('【上拉加载】开始获取下一页');
    try {
      console.log('【上拉加载】设置loadingMore为true');
      loadingMoreRef.current = true;
      setLoadingMore(true);
      await NativeModules.RNAudioPlayer.refreshList(true);
      
      // 如果播放列表没有变化，等待超时后再隐藏loading
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
      
      loadingTimeoutRef.current = setTimeout(() => {
        console.log('【上拉加载】超时，设置loadingMore为false');
        loadingMoreRef.current = false;
        setLoadingMore(false);
        loadingTimeoutRef.current = null;

        // 如果当前播放项是最后一个，强制设置为可见
        if (playList && currentMediaId) {
          const currentTrackId = getTrackId(currentMediaId);
          const currentIndex = playList.findIndex(item => getTrackId(item.mediaId) === currentTrackId && currentTrackId !== null);
          if (currentIndex === playList.length - 1) {
            console.log('【上拉加载】当前播放项是最后一个，强制设置为可见');
            setIsCurrentItemVisible(true);
          }
        }
      }, LOADING_TIMEOUT);
    } catch (error) {
      console.log('【上拉加载】获取数据失败，设置loadingMore为false:', error);
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  };

  const renderFooter = () => {
    const shouldShowLoading = isLastItemVisible && loadingMore;
    console.log('【上拉加载】Footer渲染状态:', {
      isLastItemVisible,
      loadingMore,
      shouldShowLoading
    });

    if (!shouldShowLoading) return null;

    return (
      <View style={[styles.loadingFooter, { height: xmCarUIShortSpace(60), paddingVertical: xmCarUIShortSpace(8) }]}>
        <ActivityIndicator size="small" color={theme.textColor} />
        <Text style={[styles.loadingText, { fontSize: xmCarUIShortFont(14), marginLeft: xmCarUIShortSpace(8), color: theme.textColor }]}>
          正在加载下一页...
        </Text>
      </View>
    );
  };

  // 渲染时也打印状态
  console.log('【播放列表】渲染:', {
    isListReady,
    hasScrolled: hasScrolledToCurrentItem.current,
    isCurrentItemVisible
  });

  return (
    <View style={[styles.container, { backgroundColor: 'transparent' }]}>
      <PullToRefresh
        onRefresh={handleRefresh}
        refreshText={canRefresh ? "下拉加载上一页" : ""}
        refreshingText="正在加载上一页..."
      >
        <View style={styles.listContainer}>
          <FlashList
            ref={listRef}
            data={playList}
            renderItem={({ item }) => <PlayListItem item={item} currentMediaId={currentMediaId || ''} />}
            keyExtractor={(item) => `${item.mediaId}-${item.orderNum}`}
            estimatedItemSize={xmCarUIShortSpace(128)}
            showsVerticalScrollIndicator={false}
            bounces={false}
            maintainVisibleContentPosition={{
              minIndexForVisible: 0,
              autoscrollToTopThreshold: 0
            }}
            ItemSeparatorComponent={() => <View style={{ height: xmCarUIShortSpace(8) }} />}
            overrideItemLayout={(layout, item) => {
              layout.size = xmCarUIShortSpace(128);
            }}
            onViewableItemsChanged={handleViewableItemsChanged}
            viewabilityConfig={{
              viewAreaCoveragePercentThreshold: 10,
              minimumViewTime: 100
            }}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            ListFooterComponent={renderFooter}
            onLoad={() => {
              console.log('【播放列表】FlashList加载完成');
              setIsListReady(true);
            }}
          />
          <LinearGradient
            style={[styles.gradient, { height: xmCarUIShortSpace(100) }]}
            colors={['transparent', backgroundColor]}
            locations={[0, 1]}
            pointerEvents="none"
          />
        </View>
      </PullToRefresh>
    </View>
  );
});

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
  loadingText: {
    color: '#FFFFFF',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1
  }
});

export default PlayList; 