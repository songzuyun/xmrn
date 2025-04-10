import {
  Image,
  Text,
  View,
  NativeModules,
  LayoutChangeEvent,
  StyleSheet,
  ActivityIndicator,
  Animated,
  PanResponder,
  PanResponderInstance,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native'
import React, { memo, useEffect, useState, useCallback, useRef } from 'react'
import { TabItem, TabType } from '../../../types/tab'
import { ScrollAnalyticWapper } from '@xmly/react-native-page-analytics'
import { xmCarUIEle, xmCarUIVSpace } from '../../../utils/bigScreen'
import { FetchStatus } from '../../../types/fetchStatus'
import { TabContentListItem } from '../../../types/tabContent'
import ListItem from '../ListItem'
import isEqual from 'lodash.isequal'
import default_none_content from '../../../appImages/default_none_content'
import default_none_wifi from '../../../appImages/default_none_wifi'
import CommonView from '../../../components/CommonView'
import useTabs, { TabDetailItem } from '../../../models/tabs'
import { GlobalEventEmitter } from '@xmly/rn-sdk'
import { TAB_HEADER_MARGIN_BOTTOM, RECOMMEND_TAB_DATA, MY_TAB_DATA } from '../../../constants'
import { useContainerSize } from '../../../context/ContainerSizeContext'

const ScrollAnalyticWapperId = 'TabContentWapper'
const REFRESH_HEADER_HEIGHT = xmCarUIEle(60);
const PULL_THRESHOLD = xmCarUIEle(10); // 降低下拉阈值，使更容易触发刷新

type Props = {
  index: number
  tab: TabItem
  tabDetail: TabDetailItem
  currentPage: number
  handleTabContentExpo: (tab: TabItem) => void
}

const TabContent = (props: Props) => {
  const { tab, tabDetail, index, currentPage, handleTabContentExpo } = props
  const isCurrent = currentPage === index
  const { fetchTabDetail, tabs, fetchTabsData } = useTabs()
  const isInit = tabDetail?.isInit || false
  const fetchStatus = tabDetail?.fetchStatus || FetchStatus.loading
  const contentList = tabDetail?.contentList || []
  const { containerWidth, containerHeight } = useContainerSize()
  const [refreshing, setRefreshing] = useState(false)
  const [scrollY, setScrollY] = useState(0)
  
  // 用于内容位移的动画值
  const contentOffset = useRef(new Animated.Value(0)).current;
  // 下拉的状态
  const [isPulling, setIsPulling] = useState(false);
  // 是否显示刷新头部
  const [showRefreshHeader, setShowRefreshHeader] = useState(false);
  // 创建FlatList的引用
  const flatListRef = useRef<FlatList>(null);
  // 触摸起始位置
  const touchStartY = useRef(0);
  // 是否处于下拉过程中
  const isDragging = useRef(false);
  // 自动重置定时器
  const resetTimerRef = useRef<NodeJS.Timeout | null>(null);
  // 是否已达到刷新阈值
  const hasReachedThreshold = useRef(false);
  // 阈值检测定时器
  const thresholdTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // 处理刷新
  const handleRefresh = useCallback(() => {
    if (refreshing) {
      console.log('【下拉刷新】已在刷新中，忽略重复请求');
      return;
    }
    
    console.log('【下拉刷新】开始执行刷新操作');
    setRefreshing(true);
    setShowRefreshHeader(true);
    
    // 内容下移动画
    Animated.timing(contentOffset, {
      toValue: REFRESH_HEADER_HEIGHT,
      duration: 300,
      useNativeDriver: true
    }).start();
    
    fetchTabDetail(tab.id, tab.tab_type)
      .catch(error => {
        console.log(`刷新失败:`, error);
      })
      .finally(() => {
        console.log('【下拉刷新】刷新完成，开始回弹动画');
        // 动画结束，内容回弹
        Animated.timing(contentOffset, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true
        }).start(() => {
          setRefreshing(false);
          setIsPulling(false);
          setShowRefreshHeader(false);
          console.log('【下拉刷新】重置所有状态完成');
        });
      });
  }, [refreshing, tab.id, tab.tab_type, fetchTabDetail, contentOffset]);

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
    
    // 重置阈值标记
    hasReachedThreshold.current = false;
    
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
        setShowRefreshHeader(false);
      });
    }
  }, [refreshing, contentOffset]);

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
  }, [scrollY, refreshing]);

  // 处理触摸移动事件
  const handleTouchMove = useCallback((e: any) => {
    // 如果不是在顶部或已经在刷新中，直接返回
    if (scrollY > 20 || refreshing) {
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
        setShowRefreshHeader(true);
        console.log('【下拉刷新】开始下拉，设置isPulling和showRefreshHeader为true');
        
        // 延长安全定时器时间，让用户有更多时间完成手势
        resetTimerRef.current = setTimeout(() => {
          console.log('【下拉刷新】安全定时器触发，自动重置');
          safeReset();
        }, 3000);
      }
      
      // 增大阻尼系数，让相同下拉距离产生更明显的效果
      const offset = Math.min(diff * 0.8, REFRESH_HEADER_HEIGHT);
      const reachedThreshold = offset > PULL_THRESHOLD;
      
      // 更新位移动画
      contentOffset.setValue(offset);
      console.log('【下拉刷新】下拉移动中，设置contentOffset:', offset, '是否达到阈值:', reachedThreshold);
      
      // 如果达到阈值，记录状态并设置延迟刷新定时器
      if (reachedThreshold && !hasReachedThreshold.current && !refreshing) {
        hasReachedThreshold.current = true;
        console.log('【下拉刷新】达到阈值，设置延迟触发刷新定时器');
        
        // 清除之前的阈值定时器
        if (thresholdTimerRef.current) {
          clearTimeout(thresholdTimerRef.current);
        }
        
        // 设置新的阈值定时器，500ms后自动触发刷新
        thresholdTimerRef.current = setTimeout(() => {
          // 如果已经达到阈值但还没有刷新，自动触发刷新
          if (hasReachedThreshold.current && !refreshing && isPulling) {
            console.log('【下拉刷新】阈值定时器触发刷新');
            
            // 重置内部状态
            isDragging.current = false;
            touchStartY.current = 0;
            hasReachedThreshold.current = false;
            
            // 如果有安全定时器，清除它
            if (resetTimerRef.current) {
              clearTimeout(resetTimerRef.current);
              resetTimerRef.current = null;
            }
            
            // 执行刷新
            handleRefresh();
          }
        }, 500);
      }
      
      // 新增：如果达到阈值并且下拉距离开始减小，直接触发刷新
      // 这样可以避免等待触摸结束事件，更可靠地触发刷新
      if (reachedThreshold && diff < touchStartY.current && !refreshing) {
        console.log('【下拉刷新】达到阈值并检测到回弹，自动触发刷新');
        
        // 重置内部状态
        isDragging.current = false;
        touchStartY.current = 0;
        hasReachedThreshold.current = false;
        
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
    } else {
      // 上滑手势，如果正在下拉中，则取消下拉
      if (isDragging.current) {
        hasReachedThreshold.current = false;
        if (thresholdTimerRef.current) {
          clearTimeout(thresholdTimerRef.current);
          thresholdTimerRef.current = null;
        }
        safeReset();
      }
    }
  }, [scrollY, refreshing, contentOffset, safeReset, handleRefresh, isPulling]);

  // 处理触摸结束事件
  const handleTouchEnd = useCallback((e: any) => {
    console.log('【下拉刷新】触摸结束事件被触发');
    
    // 防止重复处理
    if (refreshing) {
      console.log('【下拉刷新】已经在刷新中，忽略触摸结束事件');
      return;
    }
    
    // 如果正在下拉中
    if (isDragging.current) {
      // 获取当前偏移量，简化判断逻辑
      const pullDistance = touchStartY.current > 0 ? 
        e.nativeEvent.pageY - touchStartY.current : 0;
      
      // 计算出实际的偏移量用于判断
      const actualOffset = Math.min(pullDistance * 0.8, REFRESH_HEADER_HEIGHT);
      
      console.log('【下拉刷新】计算下拉距离:', pullDistance, '实际偏移:', actualOffset, '阈值:', PULL_THRESHOLD);
      
      // 使用偏移量判断是否触发刷新，确保与handleTouchMove计算一致
      if (actualOffset > PULL_THRESHOLD) {
        // 达到刷新阈值，触发刷新
        console.log('【下拉刷新】达到阈值，触发刷新，pullDistance:', pullDistance);
        
        // 重置内部状态
        isDragging.current = false;
        touchStartY.current = 0;
        
        // 如果有定时器，清除它
        if (resetTimerRef.current) {
          clearTimeout(resetTimerRef.current);
          resetTimerRef.current = null;
        }
        
        // 执行刷新
        handleRefresh();
      } else {
        // 未达到阈值，直接重置
        console.log('【下拉刷新】未达到阈值，重置状态，pullDistance:', pullDistance, '阈值:', PULL_THRESHOLD);
        safeReset();
      }
    }
  }, [handleRefresh, safeReset, refreshing]);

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

  useEffect(() => {
    const listener = GlobalEventEmitter.addListener(
      'appStateDidChange',
      handleAppStateDidChange,
    )

    return () => {
      listener.remove()
    }
  }, [currentPage])

  const handleAppStateDidChange = (e: any) => {
    if (e.app_state === 'active' && isCurrent) {
      handleTabContentExpo(tab)
    }
  }

  useEffect(() => {
    let isMounted = true;
    if (
      !isInit &&
      isCurrent &&
      tab?.id &&
      isMounted
    ) {
      fetchTabDetail(tab.id, tab.tab_type)
    }
    
    return () => {
      isMounted = false;
    }
  }, [currentPage, isInit, isCurrent, tab?.id, tab?.tab_type]);

  const handleRetry = async () => {
    // 检查tabs数据是否有效加载
    // 如果tabs长度为0或只包含默认值，则先加载tabs
    if (tabs.length <= 0 || 
        (tabs.length === 2 && 
         tabs.some(t => t.id === RECOMMEND_TAB_DATA.id) && 
         tabs.some(t => t.id === MY_TAB_DATA.id))) {
      console.log('【重试】tabs数据未加载或仅包含默认值，先加载tabs数据')
      try {
        await fetchTabsData()
      } catch (error) {
        console.error('【重试】加载tabs失败:', error)
      }
    } else {
      // tabs数据已加载，直接加载当前tab详情
      console.log('【重试】直接加载tab详情数据')
      fetchTabDetail(tab.id, tab.tab_type)
    }
  }

  const handleContentLayout = (e: LayoutChangeEvent, _index: number) => {
    if (contentList.length > 0 && _index === 0) {
      // 详情内容绘制完成
      NativeModules.LoadTime.trace('contentRendered')
    }
  }

  const renderItem = ({
    item,
    index,
  }: {
    item: TabContentListItem<any>
    index: number
  }) => {
    return (
      <View onLayout={(e: LayoutChangeEvent) => handleContentLayout(e, index)}>
        <ListItem
          moduleType={item.module_type}
          itemData={item}
          index={index}
          tabData={tab}
        />
      </View>
    )
  }
  
  // 渲染刷新头部
  const renderRefreshHeader = () => {
    return (
      <View style={styles.refreshHeaderContainer}>
        <Animated.View 
          style={[
            styles.refreshHeader,
            {
              opacity: contentOffset.interpolate({
                inputRange: [0, REFRESH_HEADER_HEIGHT],
                outputRange: [0, 1]
              })
            }
          ]}
        >
          <ActivityIndicator size="small" color="#FF4F4F" />
          <Text style={styles.refreshText}>
            {refreshing ? '正在刷新...' : '下拉并释放即可刷新'}
          </Text>
        </Animated.View>
      </View>
    );
  };

  const renderContent = () => {
    if (!tabDetail) {
      return null
    }

    // 所有Tab都按推荐Tab处理
    return (
      <ScrollAnalyticWapper
        id={`${ScrollAnalyticWapperId}_${props.tab.id}`}
        viewStyle={{ flex: 1 }}>
        {fetchStatus === FetchStatus.loading && (
          <View style={styles.content}>
            <Text style={{ textAlign: 'center', textAlignVertical: 'center' }}>
              加载中...
            </Text>
          </View>
        )}

        {fetchStatus === FetchStatus.error && (
          <View style={styles.content}>
            <CommonView
              label='噢，你的网络出国旅游了'
              renderImage={() => {
                return (
                  <Image
                    style={{
                      width: xmCarUIEle(360),
                      height: xmCarUIEle(360),
                    }}
                    source={default_none_wifi}
                  />
                )
              }}
              handlePress={handleRetry}
            />
          </View>
        )}

        {fetchStatus === FetchStatus.finished && contentList.length === 0 && (
          <View style={styles.content}>
            <CommonView
              label='这里什么都没有，要不咱们看看别的'
              renderImage={() => {
                return (
                  <Image
                    style={{
                      width: xmCarUIEle(360),
                      height: xmCarUIEle(360),
                    }}
                    source={default_none_content}
                    resizeMode="contain"
                  />
                )
              }}
            />
          </View>
        )}

        {fetchStatus === FetchStatus.finished && contentList.length > 0 && (
          <View 
            style={{ flex: 1 }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onResponderRelease={handleTouchEnd}
            onResponderTerminate={handleTouchEnd}
          >
            {showRefreshHeader && renderRefreshHeader()}
            <Animated.View 
              style={{ 
                flex: 1, 
                transform: [{ translateY: contentOffset }]
              }}
            >
              <FlatList
                ref={flatListRef}
                data={contentList}
                bounces={false}  // 禁用原生回弹效果
                scrollEnabled={!isPulling && !refreshing}  // 下拉刷新时禁用滚动
                removeClippedSubviews={true}
                scrollEventThrottle={16}
                keyExtractor={(_) => `${_.title}_${_.id}`}
                renderItem={renderItem}
                getItemLayout={(data, index) => ({
                  length: xmCarUIEle(387),
                  offset: xmCarUIEle(387) * index,
                  index,
                })}
                onScroll={handleScroll}
                windowSize={10}
                ListFooterComponent={() => <View style={{ height: xmCarUIEle(50) }} />}
                onResponderTerminationRequest={() => !isPulling}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              />
            </Animated.View>
          </View>
        )}
      </ScrollAnalyticWapper>
    )
  }

  return (
    <View
      style={{
        height: containerHeight ? containerHeight - TAB_HEADER_MARGIN_BOTTOM : '100%',
        width: containerWidth || '100%',
        flex: containerHeight ? 0 : 1,
      }}>
      {renderContent()}
    </View>
  )
}

export default memo(TabContent, isEqual)

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  }
});
