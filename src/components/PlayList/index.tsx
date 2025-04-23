import React, { useContext, useState, useRef } from 'react';
import { View, StyleSheet, Animated, ActivityIndicator, Text, NativeScrollEvent, NativeSyntheticEvent, ViewToken } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import LinearGradient from 'react-native-linear-gradient';
import { ThemeContext } from '../../context/themeContext';
import PlayListContext from '../../context/PlayListContext';
import PlayListItem from '../PlayListItem';
import PullToRefresh from '../PullToRefresh';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';

// 定义统一的超时时间
const LOADING_TIMEOUT = 3000;

const PlayList = () => {
  const theme = useContext(ThemeContext);
  const { playList } = useContext(PlayListContext);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [canRefresh, setCanRefresh] = useState(false);
  const [isLastItemVisible, setIsLastItemVisible] = useState(false);
  const listRef = useRef<FlashList<any>>(null);
  const prevPlayListLength = useRef(0);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastScrollY = useRef(0);

  React.useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  if (!playList) {
    return null;
  }

  const handleViewableItemsChanged = ({ viewableItems, changed }: { viewableItems: ViewToken[]; changed: ViewToken[] }) => {
    console.log('【上拉加载】可见items变化:', viewableItems.map(item => ({
      index: item.index,
      isViewable: item.isViewable
    })));

    const isFirstItemVisible = viewableItems.some(
      (item) => item.index === 0 && item.isViewable
    );
    setCanRefresh(isFirstItemVisible);

    const isLastItem = viewableItems.some(
      (item) => item.index === playList.length - 1 && item.isViewable
    );
    
    console.log('【上拉加载】最后一项状态:', {
      isLastItem,
      currentLastItemVisible: isLastItemVisible,
      isLoading: loadingMore,
      lastItemIndex: playList.length - 1
    });

    if (isLastItem !== isLastItemVisible) {
      setIsLastItemVisible(isLastItem);
      if (isLastItem && !loadingMore) {
        console.log('【上拉加载】触发加载下一页');
        handleLoadMore();
      }
    }
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentY = event.nativeEvent.contentOffset.y;
    const isScrollingUp = currentY > lastScrollY.current;
    
    console.log('【上拉加载】滚动状态:', {
      currentY,
      lastY: lastScrollY.current,
      isScrollingUp,
      isLastItemVisible,
      loadingMore
    });

    if (isLastItemVisible && isScrollingUp && !loadingMore) {
      const contentHeight = event.nativeEvent.contentSize.height;
      const scrollViewHeight = event.nativeEvent.layoutMeasurement.height;
      const scrollOffset = currentY;
      
      // 当滚动到距离底部20%的位置时触发加载
      const triggerPosition = contentHeight - scrollViewHeight * 1.2;
      
      if (scrollOffset > triggerPosition) {
        console.log('【上拉加载】滚动触发加载下一页');
        handleLoadMore();
      }
    }

    lastScrollY.current = currentY;
  };

  const handleRefresh = async () => {
    if (!canRefresh) return;
    
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, LOADING_TIMEOUT));
    setRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (loadingMore) {
      console.log('【上拉加载】正在加载中，忽略重复请求');
      return;
    }
    
    console.log('【上拉加载】开始加载下一页');
    setLoadingMore(true);
    
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
    }
    
    loadingTimeoutRef.current = setTimeout(() => {
      console.log('【上拉加载】加载完成');
      setLoadingMore(false);
      loadingTimeoutRef.current = null;
    }, LOADING_TIMEOUT);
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
              autoscrollToTopThreshold: null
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
          />
          <LinearGradient
            style={styles.gradient}
            colors={['transparent', '#000000']}
            locations={[0, 1]}
            pointerEvents="none"
          />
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
  }
});

export default PlayList; 