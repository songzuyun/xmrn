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
import { getContainerHeight, getContainerWidth } from '../../../utils/containerSize'
import { TAB_HEADER_MARGIN_BOTTOM } from '../../../constants'

const ScrollAnalyticWapperId = 'TabContentWapper'
const REFRESH_HEADER_HEIGHT = xmCarUIEle(60);
const PULL_THRESHOLD = xmCarUIEle(80); // 下拉超过这个值触发刷新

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
  const { fetchTabDetail } = useTabs()
  const isInit = tabDetail?.isInit || false
  const fetchStatus = tabDetail?.fetchStatus || FetchStatus.loading
  const contentList = tabDetail?.contentList || []
  const [containerHeight, setContainerHeight] = useState(0)
  const [containerWidth, setContainerWidth] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [scrollY, setScrollY] = useState(0)
  
  // 用于内容位移的动画值
  const contentOffset = useRef(new Animated.Value(0)).current;
  // 下拉的状态
  const [isPulling, setIsPulling] = useState(false);
  // 创建FlatList的引用
  const flatListRef = useRef<FlatList>(null);
  
  // 处理刷新
  const handleRefresh = useCallback(() => {
    if (refreshing) {
      return;
    }
    
    setRefreshing(true);
    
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
        // 动画结束，内容回弹
        Animated.timing(contentOffset, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true
        }).start(() => {
          setRefreshing(false);
          setIsPulling(false);
        });
      });
  }, [refreshing, tab.id, tab.tab_type, fetchTabDetail, contentOffset]);

  // 处理滚动事件，更新scrollY
  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    setScrollY(offsetY);
  }, []);

  // 处理触摸开始事件
  const handleTouchStart = useCallback((e: any) => {
    // 如果不是在顶部，不做特殊处理
    if (scrollY > 20 || refreshing) {
      return;
    }
    
    // 记录触摸起始位置，用于后续判断是否为下拉手势
    touchStartY.current = e.nativeEvent.pageY;
  }, [scrollY, refreshing]);

  // 触摸起始位置
  const touchStartY = useRef(0);
  // 是否处于下拉过程中
  const isDragging = useRef(false);

  // 处理触摸移动事件
  const handleTouchMove = useCallback((e: any) => {
    // 如果不是在顶部或已经在刷新中，直接返回
    if (scrollY > 20 || refreshing) {
      return;
    }
    
    const currentY = e.nativeEvent.pageY;
    const diff = currentY - touchStartY.current;
    
    // 下拉手势
    if (diff > 0) {
      // 标记为下拉中
      if (!isDragging.current) {
        isDragging.current = true;
        setIsPulling(true);
      }
      
      // 随着下拉距离增加，但增长速度减缓（阻尼效果）
      const offset = Math.min(diff * 0.5, PULL_THRESHOLD);
      
      // 更新位移动画
      contentOffset.setValue(offset);
      
      // 阻止默认滚动
      e.preventDefault && e.preventDefault();
      e.stopPropagation && e.stopPropagation();
      return false;
    } else {
      // 上滑手势，如果正在下拉中，则取消下拉
      if (isDragging.current) {
        isDragging.current = false;
        Animated.spring(contentOffset, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 7
        }).start(() => {
          setIsPulling(false);
        });
      }
    }
  }, [scrollY, refreshing, contentOffset]);

  // 处理触摸结束事件
  const handleTouchEnd = useCallback((e: any) => {
    // 如果正在下拉中
    if (isDragging.current) {
      isDragging.current = false;
      
      // 获取当前偏移量，简化判断逻辑
      const pullDistance = touchStartY.current > 0 ? 
        e.nativeEvent.pageY - touchStartY.current : 0;
      
      // 使用拉动距离判断是否触发刷新
      if (pullDistance > PULL_THRESHOLD) {
        // 达到刷新阈值，触发刷新
        handleRefresh();
      } else {
        // 未达到阈值，回弹
        Animated.spring(contentOffset, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 7
        }).start(() => {
          setIsPulling(false);
        });
      }
    }
  }, [handleRefresh, contentOffset]);

  useEffect(() => {
    const listener = GlobalEventEmitter.addListener(
      'appStateDidChange',
      handleAppStateDidChange,
    )

    return () => {
      listener.remove()
    }
  }, [currentPage])

  useEffect(() => {
    let isMounted = true;
    const fetchContainerSizes = async () => {
      const height = await getContainerHeight()
      const width = await getContainerWidth()
      if (isMounted) {
        setContainerHeight(height)
        setContainerWidth(width)
      }
    }
    
    fetchContainerSizes()
    
    return () => {
      isMounted = false;
    }
  }, [])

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

  const handleRetry = () => {
    fetchTabDetail(tab.id, tab.tab_type)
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
            {refreshing ? '正在刷新...' : '下拉可以刷新'}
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
          >
            {renderRefreshHeader()}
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
                // 使FlatList本身不捕获触摸事件，由父组件处理
                onResponderTerminationRequest={() => true}  // 如果其他组件请求响应权，允许释放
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
