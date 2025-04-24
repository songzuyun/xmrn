import React, { useContext, useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Animated, ActivityIndicator, Text, NativeScrollEvent, NativeSyntheticEvent, ViewToken, TouchableOpacity, NativeModules } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import LinearGradient from 'react-native-linear-gradient';
import IconFont from '../../components/IconFont';
import { ThemeContext } from '../../context/themeContext';
import PlayListContext from '../../context/PlayListContext';
import PlayStatusContext from '../../context/playStatusContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import PlayListItem from '../PlayListItem';
import PullToRefresh from '../PullToRefresh';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';

// 定义统一的超时时间
const LOADING_TIMEOUT = 3000;

// 辅助函数，用于从 mediaId 字符串提取 track_id
const getTrackId = (mediaId: string | undefined): string | null => {
  if (!mediaId) return null;
  // 尝试匹配两种可能的格式：/track?track_id=... 或 /track?album_id=...&track_id=...
  const match = mediaId.match(/track_id=(\d+)/);
  return match ? match[1] : null;
};

const PlayList = () => {
  const theme = useContext(ThemeContext);
  const { playList } = useContext(PlayListContext);
  const { mediaId: currentMediaId } = useContext(PlayStatusContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const [loadingMore, setLoadingMore] = useState(false);
  const [canRefresh, setCanRefresh] = useState(false);
  const [isLastItemVisible, setIsLastItemVisible] = useState(false);
  const [isCurrentItemVisible, setIsCurrentItemVisible] = useState<boolean | null>(null);
  const [isListReady, setIsListReady] = useState(false);
  const listRef = useRef<FlashList<any>>(null);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastScrollY = useRef(0);
  const hasScrolledToCurrentItem = useRef(false);
  const isScrolling = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const visibilityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const positioningTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isPositioning = useRef(false);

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

  const scrollToCurrentItem = () => {
    if (playList && currentMediaId) {
      const currentTrackId = getTrackId(currentMediaId);
      const currentIndex = playList.findIndex(item => getTrackId(item.mediaId) === currentTrackId && currentTrackId !== null);
      console.log('【播放列表】尝试定位到当前播放item:', {
        currentMediaId, // 来自 PlayStatusContext
        currentTrackId, // 提取的 Track ID
        currentIndex,
        totalItems: playList?.length,
        isListReady
      });
      
      if (currentIndex !== -1) {
        console.log('【播放列表】定位匹配到的Item MediaId:', playList[currentIndex].mediaId); // 打印匹配项的 mediaId
        // 开始定位时设置标记
        isPositioning.current = true;
        // 开始定位时设置为true，因为我们知道接下来item会被滚动到可见位置
        // setIsCurrentItemVisible(true); // 移除这里，减少一次渲染
        
        listRef.current?.scrollToIndex({
          index: currentIndex,
          animated: false
        });
        
        // 定位后延迟设置标记
        if (positioningTimeoutRef.current) {
          clearTimeout(positioningTimeoutRef.current);
        }
        positioningTimeoutRef.current = setTimeout(() => {
          hasScrolledToCurrentItem.current = true;
          isPositioning.current = false;
          if (listRef.current) {
            listRef.current.recordInteraction();
          }
        }, 500);
      }
    }
  };

  const handleViewableItemsChanged = ({ viewableItems }: { viewableItems: ViewToken[]; changed: ViewToken[] }) => {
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
    // 只在未定位时更新可刷新状态
    if (!isPositioning.current && isFirstItemVisible !== canRefresh) {
      setCanRefresh(isFirstItemVisible);
    }

    const isLastItem = viewableItems.some(
      (item) => item.index === (playList?.length || 0) - 1 && item.isViewable
    );
    
    // 只在未定位时更新最后一个item可见状态
    if (!isPositioning.current && isLastItem !== isLastItemVisible) {
      setIsLastItemVisible(isLastItem);
      if (isLastItem && !loadingMore) {
        console.log('【上拉加载】触发加载下一页');
        handleLoadMore();
      }
    }

    // 检查当前播放项是否可见
    const currentTrackId = getTrackId(currentMediaId);
    const isVisible = viewableItems.some(
      (item) => getTrackId(item.item?.mediaId) === currentTrackId && currentTrackId !== null && item.isViewable
    );

    // 只在完成首次定位后更新可见性
    if (hasScrolledToCurrentItem.current && !isPositioning.current) {
      console.log('【播放列表】更新当前item可见性:', {
        isVisible,
        currentMediaId,
        prevState: isCurrentItemVisible,
        viewableItems: viewableItems.map(item => item.item?.mediaId),
        hasScrolled: hasScrolledToCurrentItem.current,
        isListReady
      });

      // 如果当前播放项是最后一个，且正在显示最后一个item，强制设置为可见
      if (playList && currentMediaId) {
        const currentIndex = playList.findIndex(item => item.mediaId === currentMediaId);
        if (currentIndex === playList.length - 1 && isLastItem) {
          setIsCurrentItemVisible(true);
          return;
        }
      }
      
      // 如果可见性状态发生变化，才更新
      if (isVisible !== isCurrentItemVisible) {
        setIsCurrentItemVisible(isVisible);
      }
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
    // 如果正在加载中且播放列表发生变化，清除loading状态
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
      loadingTimeoutRef.current = null;
      console.log('【播放列表】数据变化，清除loading状态');
      setLoadingMore(false);
    }
  }, [playList]);

  // 监听当前播放项变化
  useEffect(() => {
    if (playList && currentMediaId && isListReady) {
      const currentIndex = playList.findIndex(item => item.mediaId === currentMediaId);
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
    if (!isScrolling.current) {
      isScrolling.current = true;
    }
    
    // 清除之前的定时器
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    // 设置新的定时器，滚动停止后再处理
    scrollTimeoutRef.current = setTimeout(() => {
      console.log('【播放列表】滚动停止');
      isScrolling.current = false;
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
      setLoadingMore(true);
      await NativeModules.RNAudioPlayer.refreshList(false);
      
      // 如果播放列表没有变化，等待超时后再隐藏loading
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
      
      loadingTimeoutRef.current = setTimeout(() => {
        console.log('【下拉刷新】超时，隐藏loading');
        setLoadingMore(false);
        loadingTimeoutRef.current = null;
      }, LOADING_TIMEOUT);
    } catch (error) {
      console.log('【下拉刷新】获取数据失败:', error);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = async () => {
    if (loadingMore) {
      console.log('【上拉加载】正在加载中，忽略重复请求');
      return;
    }
    
    console.log('【上拉加载】开始获取下一页');
    try {
      setLoadingMore(true);
      await NativeModules.RNAudioPlayer.refreshList(true);
      
      // 如果播放列表没有变化，等待超时后再隐藏loading
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
      
      loadingTimeoutRef.current = setTimeout(() => {
        console.log('【上拉加载】超时，隐藏loading');
        setLoadingMore(false);
        loadingTimeoutRef.current = null;

        // 如果当前播放项是最后一个，强制设置为可见
        if (playList && currentMediaId) {
          const currentIndex = playList.findIndex(item => item.mediaId === currentMediaId);
          if (currentIndex === playList.length - 1) {
            console.log('【上拉加载】当前播放项是最后一个，强制设置为可见');
            setIsCurrentItemVisible(true);
          }
        }
      }, LOADING_TIMEOUT);
    } catch (error) {
      console.log('【上拉加载】获取数据失败:', error);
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
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color={theme.textColor} />
        <Text style={[styles.loadingText, { color: theme.textColor }]}>
          正在加载下一页...
        </Text>
      </View>
    );
  };

  // 渲染按钮
  const renderLocateButton = () => {
    // 如果还未完成首次定位，或者当前item可见，或者正在定位中，不显示按钮
    console.log('【定位按钮】渲染检查:', {
      isListReady:isListReady,
      hasScrolled: hasScrolledToCurrentItem.current,
      isCurrentItemVisible,
      isPositioning: isPositioning.current
    });
    if (!isListReady || !hasScrolledToCurrentItem.current || isCurrentItemVisible || isPositioning.current) {
      return null;
    }

    return (
      <View style={styles.buttonContainer} pointerEvents="box-none">
        <TouchableOpacity
          style={styles.locateButton}
          onPress={scrollToCurrentItem}
        >
          <IconFont 
            iconName="aim" 
            style={styles.iconText}
          />
        </TouchableOpacity>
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
            renderItem={({ item }) => <PlayListItem item={item} />}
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
              viewAreaCoveragePercentThreshold: 50,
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
            style={styles.gradient}
            colors={['transparent', '#000000']}
            locations={[0, 1]}
            pointerEvents="none"
          />
          {renderLocateButton()}
        </View>
      </PullToRefresh>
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
    height: xmCarUIShortSpace(60),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: xmCarUIShortSpace(8),
  },
  loadingText: {
    fontSize: xmCarUIShortFont(14),
    marginLeft: xmCarUIShortSpace(8),
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: xmCarUIShortSpace(100),
    zIndex: 1
  },
  buttonContainer: {
    position: 'absolute',
    right: xmCarUIShortSpace(50),
    bottom: xmCarUIShortSpace(100),
    zIndex: 2
  },
  locateButton: {
    width: xmCarUIShortSpace(80),
    height: xmCarUIShortSpace(80),
    borderRadius: xmCarUIShortSpace(40),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  iconText: {
    fontSize: xmCarUIShortFont(40),
    color: '#FFFFFF'
  }
});

export default PlayList; 