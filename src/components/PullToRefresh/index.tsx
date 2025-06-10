import {
  View,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Text,
  NativeSyntheticEvent,
  NativeScrollEvent,
  FlatList,
  Easing,
} from 'react-native'
import React, { useState, useCallback, useRef, useEffect, ReactNode } from 'react'
import { xmCarUIEle } from '../../utils/bigScreen'

const REFRESH_HEADER_HEIGHT = xmCarUIEle(60);
const PULL_THRESHOLD = 0; // 无阈值，立即触发刷新
// 设置刷新冷却时间（毫秒）
const REFRESH_COOLDOWN = 1000;

// 新增：跟踪最后一次刷新时间
let lastRefreshTime = 0;

type Props = {
  children?: ReactNode;
  onRefresh?: () => Promise<void>;
  flatListProps?: any;
  data?: any[];
  renderItem?: any;
  style?: any;
  refreshHeaderColor?: string;
  refreshTextColor?: string;
  refreshText?: string;
  refreshingText?: string;
  ListFooterComponent?: React.ComponentType<any> | React.ReactElement | null;
  ListEmptyComponent?: React.ComponentType<any> | React.ReactElement | null;
  keyExtractor?: (item: any, index: number) => string;
  isRefreshing?: boolean;
  showRefreshHeader?: boolean;
  headerComponent?: ReactNode;
}

const PullToRefresh = (props: Props) => {
  const {
    children,
    onRefresh,
    flatListProps,
    data,
    renderItem,
    style,
    refreshHeaderColor = '#FF4F4F',
    refreshTextColor = '#666',
    refreshText = '下拉并释放即可刷新',
    refreshingText = '正在刷新...',
    ListFooterComponent,
    ListEmptyComponent,
    keyExtractor,
    isRefreshing,
    showRefreshHeader: externalShowRefreshHeader,
    headerComponent,
  } = props;
  
  // 通过onRefresh是否存在来决定是否启用下拉刷新功能
  const enablePullToRefresh = !!onRefresh;
  
  // 使用外部传入的refreshing状态，如果没有则使用内部状态
  const [internalRefreshing, setInternalRefreshing] = useState(false);
  const refreshing = isRefreshing !== undefined ? isRefreshing : internalRefreshing;
  
  const [scrollY, setScrollY] = useState(0);
  
  // 用于内容位移的动画值
  const contentOffset = useRef(new Animated.Value(0)).current;
  // 下拉的状态
  const [isPulling, setIsPulling] = useState(false);
  // 是否显示刷新头部 - 使用外部状态或内部状态
  const [internalShowRefreshHeader, setInternalShowRefreshHeader] = useState(false);
  const showRefreshHeader = externalShowRefreshHeader !== undefined ? externalShowRefreshHeader : internalShowRefreshHeader;
  
  // 创建FlatList的引用
  const flatListRef = useRef<FlatList>(null);
  // 触摸起始位置
  const touchStartY = useRef(0);
  // 是否处于下拉过程中
  const isDragging = useRef(false);
  // 自动重置定时器
  const resetTimerRef = useRef<NodeJS.Timeout | null>(null);
  // 阈值检测定时器
  const thresholdTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // 安全重置函数 - 确保所有状态都回到初始状态
  const safeReset = useCallback(() => {
    console.log('【下拉刷新】安全重置所有状态');
    
    // 如果有定时器，清除它
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    
    if (thresholdTimerRef.current) {
      clearTimeout(thresholdTimerRef.current);
      thresholdTimerRef.current = null;
    }
    
    // 只有在非刷新状态下才重置
    if (!refreshing) {
      isDragging.current = false;
      touchStartY.current = 0;
      
      // 回弹动画
      Animated.spring(contentOffset, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 7
      }).start(() => {
        setIsPulling(false);
        setInternalShowRefreshHeader(false);
      });
    }
  }, [refreshing, contentOffset]);
  
  // 处理刷新
  const handleRefresh = useCallback(() => {
    if (!enablePullToRefresh || !onRefresh) {
      console.log('【下拉刷新】未提供刷新函数，忽略刷新请求');
      return;
    }
    
    if (refreshing) {
      console.log('【下拉刷新】已在刷新中，忽略重复请求');
      return;
    }
    
    // 新增：防抖检查，避免短时间内多次触发刷新
    const now = Date.now();
    if (now - lastRefreshTime < REFRESH_COOLDOWN) {
      console.log(`【下拉刷新】刷新操作太频繁，冷却时间内（${REFRESH_COOLDOWN}ms）忽略请求`);
      // 重置状态但不触发刷新
      safeReset();
      return;
    }
    
    // 更新最后刷新时间
    lastRefreshTime = now;
    
    console.log('【下拉刷新】开始执行刷新操作');
    setInternalRefreshing(true);
    setInternalShowRefreshHeader(true);
    
    // 内容下移动画 - 使用合适的值让刷新头部能正常显示
    Animated.timing(contentOffset, {
      toValue: REFRESH_HEADER_HEIGHT,
      duration: 300,
      useNativeDriver: true
    }).start();
    
    onRefresh()
      .catch(error => {
        console.log(`刷新失败:`, error);
      })
      .finally(() => {
        console.log('【下拉刷新】刷新完成，开始回弹动画');
        
        // 立即开始重置所有状态，与动画同步进行
        setInternalRefreshing(false);
        setIsPulling(false);
        
        // 动画结束，内容回弹，使用加速配置让动画更流畅
        Animated.timing(contentOffset, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic) // 添加缓动函数使动画更加自然
        }).start(() => {
          // 动画完成后只记录日志，不再进行状态变更
          setInternalShowRefreshHeader(false);
          console.log('【下拉刷新】重置所有状态完成');
        });
      });
  }, [refreshing, onRefresh, contentOffset, enablePullToRefresh, safeReset]);

  // 处理滚动事件，更新scrollY
  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    setScrollY(offsetY);
    
    // 如果开始滚动且正在下拉，重置状态
    if (offsetY > 0 && (isPulling || isDragging.current)) {
      safeReset();
    }
  }, [isPulling, safeReset]);

  // 处理触摸开始事件
  const handleTouchStart = useCallback((e: any) => {
    // 如果禁用了下拉刷新功能，直接返回
    if (!enablePullToRefresh) {
      return;
    }
    
    // 如果不是在顶部，不做特殊处理
    if (scrollY > 20 || refreshing) {
      console.log('【下拉刷新】触摸开始，但scrollY > 20或refreshing为true，不处理下拉', {scrollY, refreshing});
      return;
    }
    
    // 如果有定时器，清除它
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    
    // 记录触摸起始位置，用于后续判断是否为下拉手势
    touchStartY.current = e.nativeEvent.pageY;
    console.log('【下拉刷新】触摸开始，记录起始位置:', touchStartY.current);
  }, [scrollY, refreshing, enablePullToRefresh]);

  // 处理触摸移动事件
  const handleTouchMove = useCallback((e: any) => {
    console.log('【下拉刷新】触摸移动事件被触发');
    // 如果禁用了下拉刷新功能，直接返回
    if (!enablePullToRefresh) {
      return;
    }
    
    // 如果不是在顶部或已经在刷新中，直接返回
    if (scrollY > 20 || refreshing) {
      return;
    }
    
    // 新增：防抖检查，避免短时间内多次触发
    const now = Date.now();
    if (now - lastRefreshTime < REFRESH_COOLDOWN) {
      console.log(`【下拉刷新】冷却时间内（${REFRESH_COOLDOWN}ms）忽略下拉操作`);
      return;
    }
    
    const currentY = e.nativeEvent.pageY;
    const diff = currentY - touchStartY.current;
    
    console.log('【下拉刷新】触摸移动，当前位置:', currentY, '差值:', diff, '是否正在下拉:', isDragging.current);
    
    // 下拉手势
    if (diff > 0) {
      // 标记为下拉中
      if (!isDragging.current) {
        isDragging.current = true;
        setIsPulling(true);
        setInternalShowRefreshHeader(true);
        console.log('【下拉刷新】开始下拉，设置isPulling和showRefreshHeader为true');
        
        // 直接触发刷新，不等待达到阈值
        if (!refreshing) {
          console.log('【下拉刷新】检测到下拉，立即触发刷新');
          
          // 重置内部状态
          isDragging.current = false;
          touchStartY.current = 0;
          
          // 如果有定时器，清除它
          if (resetTimerRef.current) {
            clearTimeout(resetTimerRef.current);
            resetTimerRef.current = null;
          }
          
          if (thresholdTimerRef.current) {
            clearTimeout(thresholdTimerRef.current);
            thresholdTimerRef.current = null;
          }
          
          // 执行刷新
          handleRefresh();
          return;
        }
        
        // 延长安全定时器时间，让用户有更多时间完成手势
        resetTimerRef.current = setTimeout(() => {
          console.log('【下拉刷新】安全定时器触发，自动重置');
          safeReset();
        }, 3000);
      }
      
      // 增大阻尼系数，让相同下拉距离产生更明显的效果
      const offset = Math.min(diff * 0.8, REFRESH_HEADER_HEIGHT);
      
      // 更新位移动画
      contentOffset.setValue(offset);
      console.log('【下拉刷新】下拉移动中，设置contentOffset:', offset);
    } else {
      // 上滑手势，如果正在下拉中，则取消下拉
      if (isDragging.current) {
        if (thresholdTimerRef.current) {
          clearTimeout(thresholdTimerRef.current);
          thresholdTimerRef.current = null;
        }
        safeReset();
      }
    }
  }, [scrollY, refreshing, contentOffset, safeReset, handleRefresh, isPulling, enablePullToRefresh]);

  // 处理触摸结束事件 - 简化逻辑，因为我们现在是立即触发刷新
  const handleTouchEnd = useCallback((e: any) => {
    // 如果禁用了下拉刷新功能，直接返回
    if (!enablePullToRefresh) {
      return;
    }
    
    console.log('【下拉刷新】触摸结束事件被触发');
    
    // 防止重复处理
    if (refreshing) {
      console.log('【下拉刷新】已经在刷新中，忽略触摸结束事件');
      return;
    }
    
    // 新增：防抖检查
    const now = Date.now();
    if (now - lastRefreshTime < REFRESH_COOLDOWN) {
      console.log(`【下拉刷新】冷却时间内（${REFRESH_COOLDOWN}ms）忽略触摸结束事件`);
      safeReset();
      return;
    }
    
    // 如果正在下拉中，直接复位
    if (isDragging.current) {
      console.log('【下拉刷新】触摸结束，重置状态');
      safeReset();
    }
  }, [safeReset, refreshing, enablePullToRefresh]);

  useEffect(() => {
    // 组件卸载时清理所有定时器
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
      if (thresholdTimerRef.current) {
        clearTimeout(thresholdTimerRef.current);
      }
    };
  }, []);

  // 渲染刷新头部
  const renderRefreshHeader = () => {
    if (!showRefreshHeader && !refreshing) return null;
    
    const refreshContent = headerComponent || (
      <View style={[styles.refreshHeader, { backgroundColor: 'transparent', borderWidth: 0 }]}>
        <View style={[styles.refreshIconContainer, { backgroundColor: 'transparent', borderWidth: 0 }]}>
          <Animated.Text style={[styles.refreshArrow, { 
            transform: [{ rotate: isPulling ? '180deg' : '0deg' }] 
          }]}>
            ↓
          </Animated.Text>
        </View>
        <Text style={styles.refreshText}>
          {refreshing ? refreshingText : refreshText}
        </Text>
        {refreshing && (
          <ActivityIndicator 
            color={refreshTextColor} 
            style={{ marginLeft: 5 }}
          />
        )}
      </View>
    );
    
    // 优化：只有在需要显示时才添加边距
    return (
      <Animated.View 
        style={[
          styles.refreshContainer, 
          { 
            transform: [{ translateY: contentOffset }],
            opacity: refreshing || isPulling ? 1 : 0,
            height: REFRESH_HEADER_HEIGHT,
            // 调整定位方式，确保刷新提示在列表上方
            position: 'absolute',
            top: -REFRESH_HEADER_HEIGHT, // 将其放在容器顶部上方
            left: 0,
            right: 0,
            zIndex: 10,
            backgroundColor: 'transparent', // 确保背景透明
            borderWidth: 0 // 确保没有边框
          }
        ]}
      >
        {refreshContent}
      </Animated.View>
    );
  };

  // 如果使用FlatList（提供data和renderItem）
  if (data && renderItem) {
    return (
      <View 
        style={[styles.container, style]}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onResponderRelease={handleTouchEnd}
        onResponderTerminate={handleTouchEnd}
      >
        {renderRefreshHeader()}
        <Animated.View 
          style={{ 
            flex: 1, 
            transform: [{ translateY: contentOffset }],
            paddingTop: refreshing ? REFRESH_HEADER_HEIGHT : 0 // 刷新时为头部预留空间
          }}
        >
          <FlatList
            ref={flatListRef}
            data={data}
            bounces={false}  // 禁用原生回弹效果
            scrollEnabled={!isPulling && !refreshing}  // 下拉刷新时禁用滚动
            removeClippedSubviews={true}
            scrollEventThrottle={16}
            keyExtractor={keyExtractor || ((item: any) => `${item.id}`)}
            renderItem={renderItem}
            onScroll={handleScroll}
            ListFooterComponent={ListFooterComponent}
            ListEmptyComponent={ListEmptyComponent}
            onResponderTerminationRequest={() => !isPulling}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            {...flatListProps}
          />
        </Animated.View>
      </View>
    );
  }

  // 如果使用自定义内容（children）
  return (
    <View style={[styles.container, style]} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={safeReset}>
      {renderRefreshHeader()}
      <Animated.View 
        style={[
          styles.contentContainer,
          {
            transform: [{ translateY: contentOffset }],
            paddingTop: refreshing ? REFRESH_HEADER_HEIGHT : 0, // 刷新时为头部预留空间
            // 确保在下拉过程中内容不会突然消失
            minHeight: '100%'
          }
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  refreshHeaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: REFRESH_HEADER_HEIGHT,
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
  refreshContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  refreshIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshArrow: {
    fontSize: xmCarUIEle(16),
  },
  contentContainer: {
    flex: 1,
  },
});

export default PullToRefresh; 