import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  InteractionManager,
} from 'react-native';
import { GestureHandlerRootView, Gesture, GestureDetector } from 'react-native-gesture-handler';
import { RecyclerListView, DataProvider, LayoutProvider } from 'recyclerlistview';
import { xmCarUIEle } from '../../utils/bigScreen';
import Animated, { 
  useSharedValue, 
  withSpring, 
  withTiming, 
  runOnJS,
  useAnimatedStyle 
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const LIST_WIDTH = 800;
const LIST_HEIGHT = 600;
const ITEM_HEIGHT = 100;
const REFRESH_HEADER_HEIGHT = xmCarUIEle(60);
const PULL_THRESHOLD = xmCarUIEle(10);

const HomePage3: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(3);
  const [data, setData] = useState<number[]>(() => {
    return Array.from({ length: 20 }, (_, i) => i + 41);
  });
  const [loadingMore, setLoadingMore] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);
  const lastUpdateTime = useRef(Date.now());
  const [initialOffset, setInitialOffset] = useState(0);
  const [initialRenderIndex, setInitialRenderIndex] = useState(0);
  const isRefreshing = useSharedValue(false);
  const isFirstItemVisible = useSharedValue(false);

  // 下拉刷新相关状态
  const [refreshing, setRefreshing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [showRefreshHeader, setShowRefreshHeader] = useState(false);
  const contentOffset = useSharedValue(0);
  const touchStartY = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const hasReachedThreshold = useSharedValue(false);

  // 创建数据提供者
  const [dataProvider, setDataProvider] = useState(() => new DataProvider((r1, r2) => r1 !== r2));
  
  // 创建布局提供者
  const layoutProvider = useRef(new LayoutProvider(
    (index) => {
      console.log('Getting layout type for index:', index);
      return index % 2;
    },
    (type, dim, index) => {
      console.log('Setting dimensions for type:', type, 'index:', index);
      dim.width = LIST_WIDTH;
      dim.height = ITEM_HEIGHT;
    }
  )).current;

  // 创建动画样式
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: contentOffset.value }],
    };
  });

  const refreshHeaderStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: contentOffset.value }],
      opacity: refreshing || isPulling ? 1 : 0,
    };
  });

  // 更新数据提供者
  useEffect(() => {
    console.log('Data updated:', data);
    const newDataProvider = dataProvider.cloneWithRows(data);
    console.log('New data provider created with rows:', data.length);
    setDataProvider(newDataProvider);
  }, [data]);

  const renderItem = React.useCallback(
    (type: string | number, item: number, index: number) => {
      return (
        <View style={[styles.item]}>
          <Text style={styles.itemText}>Item {item}</Text>
        </View>
      );
    },
    []
  );

  const onRefresh = useCallback(async () => {
    if (currentPage <= 1) return;
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newPage = currentPage - 1;
    const newData = Array.from({ length: 20 }, (_, i) => i + (newPage - 1) * 20 + 1);
    
    // 设置刷新状态
    isRefreshing.value = true;
    
    // 计算新的初始渲染索引和偏移量
    const newInitialIndex = newData.length;
    const newInitialOffset = newInitialIndex * ITEM_HEIGHT;
    
    console.log('Refresh position:', {
      newInitialIndex,
      newInitialOffset,
      newDataLength: newData.length,
      newData: newData
    });
    
    // 更新初始位置
    setInitialRenderIndex(newInitialIndex);
    setInitialOffset(newInitialOffset);
    
    // 更新数据
    setData(prevData => [...newData, ...prevData]);
    setCurrentPage(newPage);
    lastUpdateTime.current = Date.now();
  }, [currentPage]);

  // 处理数据更新后的滚动
  const handleDataUpdate = useCallback(() => {
    console.log('handleDataUpdate called:', {
      isRefreshing: isRefreshing.value,
      initialRenderIndex,
      hasRef: !!recyclerListRef.current
    });

    if (isRefreshing.value && recyclerListRef.current) {
      console.log('Attempting to scroll to index:', initialRenderIndex);
      InteractionManager.runAfterInteractions(() => {
        recyclerListRef.current?.scrollToIndex(initialRenderIndex, false);
        isRefreshing.value = false;
        console.log('Scroll completed');
      });
    }
  }, [initialRenderIndex]);

  // 处理可见索引变化
  const handleVisibleIndicesChanged = useCallback((all: number[], now: number[], notNow: number[]) => {
    // 检查第一个项目是否可见
    if (now.length > 0) {
      isFirstItemVisible.value = now.includes(0);
    }
    console.log('First item visible:', isFirstItemVisible.value, 'Visible indices:', now);
  }, []);

  // 处理滚动事件
  const handleScroll = useCallback((event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    setIsAtTop(offsetY <= 0);
    
    // 如果不是在刷新状态，更新初始偏移量
    if (!isRefreshing.value) {
      setInitialOffset(offsetY);
    }
  }, []);

  // 添加 RecyclerListView 的引用
  const recyclerListRef = useRef<any>(null);

  // 处理刷新
  const handleRefresh = useCallback(async () => {
    if (refreshing) {
      console.log('【下拉刷新】已在刷新中，忽略重复请求');
      return;
    }
    
    console.log('【下拉刷新】开始执行刷新操作');
    runOnJS(setRefreshing)(true);
    runOnJS(setShowRefreshHeader)(true);
    
    // 内容下移动画
    contentOffset.value = withTiming(REFRESH_HEADER_HEIGHT, {
      duration: 300
    });
    
    try {
      await onRefresh();
    } catch (error) {
      console.log(`刷新失败:`, error);
    } finally {
      console.log('【下拉刷新】刷新完成，开始回弹动画');
      // 动画结束，内容回弹
      contentOffset.value = withTiming(0, {
        duration: 300
      }, () => {
        runOnJS(setRefreshing)(false);
        runOnJS(setIsPulling)(false);
        runOnJS(setShowRefreshHeader)(false);
        console.log('【下拉刷新】重置所有状态完成');
      });
    }
  }, [refreshing, onRefresh, contentOffset]);

  // 安全重置函数
  const safeReset = useCallback(() => {
    console.log('【下拉刷新】安全重置所有状态');
    
    // 只有在非刷新状态下才重置
    if (!refreshing) {
      isDragging.value = false;
      touchStartY.value = 0;
      hasReachedThreshold.value = false;
      
      // 回弹动画
      contentOffset.value = withSpring(0, {
        damping: 7,
        stiffness: 50
      }, () => {
        runOnJS(setIsPulling)(false);
        runOnJS(setShowRefreshHeader)(false);
      });
    }
  }, [refreshing, contentOffset]);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(!refreshing)
        .onBegin(() => {
          // 只有在列表顶部时才启用下拉手势
          if (!isFirstItemVisible.value || refreshing) {
            return false;
          }
          return true;
        })
        .onUpdate((event) => {
          const { translationY } = event;
          
          // 只处理下拉手势
          if (translationY > 0) {
            if (!isDragging.value) {
              isDragging.value = true;
              runOnJS(setIsPulling)(true);
              runOnJS(setShowRefreshHeader)(true);
            }
            
            const offset = Math.min(translationY * 0.8, REFRESH_HEADER_HEIGHT);
            const reachedThreshold = offset > PULL_THRESHOLD;
            
            contentOffset.value = offset;
            
            if (reachedThreshold && !hasReachedThreshold.value && !refreshing) {
              hasReachedThreshold.value = true;
            }
          } else if (isDragging.value) {
            hasReachedThreshold.value = false;
            runOnJS(safeReset)();
          }
        })
        .onEnd((event) => {
          const { translationY } = event;
          
          if (refreshing || !isDragging.value) return;
          
          const actualOffset = Math.min(translationY * 0.8, REFRESH_HEADER_HEIGHT);
          
          if (actualOffset > PULL_THRESHOLD) {
            isDragging.value = false;
            hasReachedThreshold.value = false;
            runOnJS(handleRefresh)();
          } else {
            runOnJS(safeReset)();
          }
        })
        .simultaneousWithExternalGesture(Gesture.Native())
        .shouldCancelWhenOutside(true)
        .minDistance(5),
    [refreshing, safeReset, handleRefresh]
  );

  const onLoadMore = useCallback(async () => {
    if (currentPage >= 5) return;
    setLoadingMore(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newPage = currentPage + 1;
    const newData = Array.from({ length: 20 }, (_, i) => i + (newPage - 1) * 20 + 1);
    setData(prevData => [...prevData, ...newData]);
    setCurrentPage(newPage);
    setLoadingMore(false);
    lastUpdateTime.current = Date.now();
  }, [currentPage]);

  // 渲染刷新头部
  const renderRefreshHeader = () => {
    if (!showRefreshHeader && !refreshing) return null;
    
    return (
      <Animated.View 
        style={[
          styles.refreshContainer,
          refreshHeaderStyle,
          { 
            height: REFRESH_HEADER_HEIGHT,
            position: 'absolute',
            top: -REFRESH_HEADER_HEIGHT,
            left: 0,
            right: 0,
            zIndex: 10,
          }
        ]}
      >
        <View style={styles.refreshHeader}>
          <View style={styles.refreshIconContainer}>
            <Animated.Text style={[styles.refreshArrow, { 
              transform: [{ rotate: isPulling ? '180deg' : '0deg' }] 
            }]}>
              ↓
            </Animated.Text>
          </View>
          <Text style={styles.refreshText}>
            {refreshing ? '正在刷新...' : '下拉并释放即可刷新'}
          </Text>
          {refreshing && (
            <ActivityIndicator 
              color="#666" 
              style={{ marginLeft: 5 }}
            />
          )}
        </View>
      </Animated.View>
    );
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.listContainer}>
        {renderRefreshHeader()}
        <Animated.View 
          style={[
            { 
              flex: 1,
              paddingTop: refreshing ? REFRESH_HEADER_HEIGHT : 0
            },
            animatedStyle
          ]}
        >
          <RecyclerListView
            ref={recyclerListRef}
            dataProvider={dataProvider}
            layoutProvider={layoutProvider}
            rowRenderer={renderItem}
            onEndReached={onLoadMore}
            onEndReachedThreshold={0.1}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            renderAheadOffset={1000}
            extendedState={{ loadingMore }}
            style={styles.list}
            contentContainerStyle={styles.contentContainer}
            forceNonDeterministicRendering={true}
            initialRenderIndex={initialRenderIndex}
            initialOffset={initialOffset}
            onVisibleIndicesChanged={handleVisibleIndicesChanged}
            onContentSizeChange={handleDataUpdate}
          />
          <GestureDetector gesture={panGesture}>
            <Animated.View 
              style={[
                StyleSheet.absoluteFill,
                { 
                  height: isFirstItemVisible.value ? '100%' : 0,
                  pointerEvents: isFirstItemVisible.value ? 'auto' : 'none'
                }
              ]} 
            />
          </GestureDetector>
        </Animated.View>
        {loadingMore && (
          <View style={styles.footer}>
            <Text style={styles.footerText}>正在加载...</Text>
          </View>
        )}
      </View>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    width: LIST_WIDTH,
    height: LIST_HEIGHT,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
  },
  list: {
    flex: 1,
    width: '100%',
  },
  contentContainer: {
    flexGrow: 1,
  },
  item: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    height: ITEM_HEIGHT,
    width: LIST_WIDTH,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  itemText: {
    fontSize: 30,
    color: '#000',
  },
  footer: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  footerText: {
    fontSize: 14,
    color: '#666',
  },
  refreshContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  refreshHeader: {
    height: REFRESH_HEADER_HEIGHT,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshText: {
    marginLeft: xmCarUIEle(8),
    fontSize: xmCarUIEle(14),
    color: '#666'
  },
  refreshIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshArrow: {
    fontSize: xmCarUIEle(16),
  },
});

export default HomePage3; 