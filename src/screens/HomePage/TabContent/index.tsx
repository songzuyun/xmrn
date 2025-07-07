import {
  Image,
  Text,
  View,
  NativeModules,
  LayoutChangeEvent,
  StyleSheet,
  FlatList,
} from 'react-native'
import React, { memo, useEffect, useCallback, useState } from 'react'
import { TabItem } from '../../../types/tab'
import { ScrollAnalyticWapper } from '@xmly/react-native-page-analytics'
import { xmCarUIEle, xmCarUIFont } from '../../../utils/bigScreen'
import { FetchStatus } from '../../../types/fetchStatus'
import { TabContentListItem } from '../../../types/tabContent'
import ListItem from '../ListItem'
import isEqual from 'lodash.isequal'
import default_none_content from '../../../appImages/default_none_content'
import default_none_wifi from '../../../appImages/default_none_wifi'
import CommonView from '../../../components/CommonView'
import useTabs, { TabDetailItem } from '../../../models/tabs'
import { GlobalEventEmitter } from '@xmly/rn-sdk'
import { TAB_HEADER_HEIGHT, TAB_HEADER_MARGIN_BOTTOM, RECOMMEND_TAB_DATA, MY_TAB_DATA } from '../../../constants'
import { useContainerSize } from '../../../context/ContainerSizeContext'
import NativeLoadTime from '../../../specs/NativeLoadTime'
import PullToRefresh2 from '../../../components/PulltoRefresh2'
import RefreshHeader from '../../../components/RefreshHeader'

const ScrollAnalyticWapperId = 'TabContentWapper'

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

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    await fetchTabDetail(tab.id, tab.tab_type);
    setRefreshing(false)
  }, [tab?.id, tab?.tab_type, fetchTabDetail]);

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
      NativeLoadTime.trace('contentRendered')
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
            <Text style={{ textAlign: 'center', textAlignVertical: 'center', fontSize: xmCarUIFont(32), fontWeight: '500', lineHeight: xmCarUIFont(40) }}>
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
          <PullToRefresh2
            refreshing={refreshing}
            onRefresh={handleRefresh}
            HeaderComponent={() => <RefreshHeader refreshing={refreshing} />}
            headerHeight={xmCarUIEle(100)}
            refreshTriggerHeight={xmCarUIEle(100)}
            refreshingHoldHeight={xmCarUIEle(100)}
          >
            <FlatList
                data={contentList}
                renderItem={renderItem}
                keyExtractor={(_) => `${_.title}_${_.id}`}
                bounces={false}
                removeClippedSubviews={true}
                scrollEventThrottle={16}
                windowSize={10}
                getItemLayout={(data:any, index:any) => ({
                  length: xmCarUIEle(387),
                  offset: xmCarUIEle(387) * index,
                  index,
                })}
                ListFooterComponent={() => <View style={{ height: xmCarUIEle(100) }} />}
              />
          </PullToRefresh2>
          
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
        paddingBottom: 80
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
    marginTop: -((TAB_HEADER_HEIGHT + TAB_HEADER_MARGIN_BOTTOM) / 2),
  },
});
