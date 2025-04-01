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
} from 'react-native'
import React, { memo, useEffect, useState, useCallback, useRef } from 'react'
import { TabItem, TabType } from '../../../types/tab'
import { ScrollAnalyticWapper } from '@xmly/react-native-page-analytics'
import { xmCarUIEle, xmCarUIVSpace } from '../../../utils/bigScreen'
import { FetchStatus } from '../../../types/fetchStatus'
import { TabContentListItem } from '../../../types/tabContent'
import ListItem from '../ListItem'
import isEqual from 'lodash.isequal'
import default_none_tower from '../../../appImages/default_none_tower'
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
  
  // 用于内容位移的动画值
  const contentOffset = useRef(new Animated.Value(0)).current;
  // 下拉的状态
  const [isPulling, setIsPulling] = useState(false);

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

  // 创建手势响应器
  const panResponder = useRef<PanResponderInstance>(
    PanResponder.create({
      // 尝试在触摸开始时就获取响应权
      onStartShouldSetPanResponder: () => {
        // 对于推荐Tab，在开始阶段就尝试获取响应权
        return tab.tab_type === TabType.Recommend;
      },
      // 在捕获阶段尝试获取初始响应权（更高优先级）
      onStartShouldSetPanResponderCapture: () => {
        // 对于推荐Tab，在捕获阶段也尝试获取响应权
        return tab.tab_type === TabType.Recommend;
      },
      // 在捕获阶段尝试获取移动响应权（最高优先级）
      onMoveShouldSetPanResponderCapture: (_, gestureState) => {
        // 只在明显的下拉动作时在捕获阶段获取响应权
        const shouldCapture = tab.tab_type === TabType.Recommend && 
                             !refreshing && 
                             gestureState.dy > 10 && 
                             Math.abs(gestureState.dx) < Math.abs(gestureState.dy);
        
        return shouldCapture; // 为推荐Tab返回true，以更高优先级获取手势
      },
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // 使用containerHeight的一半作为下拉响应区域
        // 如果containerHeight还未获取到，使用500作为默认值
        const halfHeight = containerHeight ? containerHeight / 2 : 500;
        
        // 调整判断逻辑，对推荐Tab放宽响应条件
        let shouldRespond;
        if (tab.tab_type === TabType.Recommend) {
          shouldRespond = !refreshing && gestureState.dy > 0;
        } else {
          shouldRespond = !refreshing && gestureState.dy > 0 && gestureState.moveY < halfHeight;
        }
        
        return shouldRespond;
      },
      // 获得响应权的回调
      onPanResponderGrant: (_, gestureState) => {
        // 如果是推荐Tab，在获得响应权时立即禁用FlashList的滚动
        if (tab.tab_type === TabType.Recommend && !isPulling) {
          setIsPulling(true);
        }
      },
      onPanResponderMove: (_, gestureState) => {
        if (refreshing) return;
        
        // 随着下拉距离增加，但增长速度减缓（降低阻尼系数，让下拉更顺滑）
        const offset = Math.min(gestureState.dy * 0.6, PULL_THRESHOLD);
        
        // 更新内容偏移量
        contentOffset.setValue(offset);
        
        // 标记正在下拉
        if (offset > 0 && !isPulling) {
          setIsPulling(true);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (refreshing) return;
        
        if (gestureState.dy > PULL_THRESHOLD) {
          // 达到阈值，触发刷新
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
      },
      // 当其他组件成为响应者时的回调
      onPanResponderTerminate: () => {
        // 对于推荐Tab，尝试立即重新获取响应权
        if (tab.tab_type === TabType.Recommend && !refreshing) {
          // 如果是推荐Tab，可以尝试直接触发刷新
          if (isPulling) {
            handleRefresh();
            return;
          }
        }
        
        if (!refreshing) {
          Animated.spring(contentOffset, {
            toValue: 0,
            useNativeDriver: true,
            tension: 50,
            friction: 7
          }).start(() => {
            setIsPulling(false);
          });
        }
      },
      // 判断是否应该将响应权交给其他组件
      onPanResponderTerminationRequest: () => {
        // 对于推荐Tab，无论如何都拒绝释放响应权
        if (tab.tab_type === TabType.Recommend) {
          return false;
        }
        
        // 返回false表示拒绝释放响应权
        return !isPulling; // 如果正在下拉，则拒绝其他组件请求
      }
    })
  ).current;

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
      tab?.tab_type !== TabType.Recommend &&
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

    // 记录是否为推荐Tab
    const isRecommendTab = tab.tab_type === TabType.Recommend;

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
                      width: xmCarUIEle(240),
                      height: xmCarUIEle(240),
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
                      width: xmCarUIEle(240),
                      height: xmCarUIEle(240),
                    }}
                    source={default_none_tower}
                  />
                )
              }}
            />
          </View>
        )}

        {fetchStatus === FetchStatus.finished && contentList.length > 0 && (
          <View 
            style={{ flex: 1 }} 
            {...panResponder.panHandlers}
          >
            {renderRefreshHeader()}
            <Animated.View 
              style={{ 
                flex: 1, 
                transform: [{ translateY: contentOffset }]
              }}
            >
              <FlatList
                data={contentList}
                // 推荐Tab禁用弹性滚动
                bounces={true}
                // 推荐Tab在下拉时完全禁用滚动
                scrollEnabled={!isPulling && !refreshing}
                // FlatList没有disableScrollViewPanResponder这个属性，但它有removeClippedSubviews
                removeClippedSubviews={true}
                scrollEventThrottle={16}
                keyExtractor={(_) => `${_.title}_${_.id}`}
                renderItem={renderItem}
                // FlatList没有estimatedItemSize属性，改用getItemLayout
                getItemLayout={(data, index) => ({
                  length: xmCarUIEle(387),
                  offset: xmCarUIEle(387) * index,
                  index,
                })}
                // FlatList优化
                windowSize={10}
                // 尝试给推荐Tab添加额外的触摸响应捕获，以便更好地控制手势
                onStartShouldSetResponderCapture={ () => true }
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
