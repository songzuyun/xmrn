import {
  Image,
  Text,
  View,
  Dimensions,
  NativeModules,
  LayoutChangeEvent,
  StyleSheet,
} from 'react-native'
import React, { memo, useEffect } from 'react'
import { TabItem, TabType } from '../../../types/tab'
import { FlashList } from '@shopify/flash-list'
import { ScrollAnalyticWapper } from '@xmly/react-native-page-analytics'
import { xmUIEle } from '../../../utils/bigScreen'
import { FetchStatus } from '../../../types/fetchStatus'
import { TabContentListItem } from '../../../types/tabContent'
import ListItem from '../ListItem'
import isEqual from 'lodash.isequal'
import default_none_tower from '../../../appImages/default_none_tower'
import default_none_wifi from '../../../appImages/default_none_wifi'
import EmptyView from '../../../components/EmptyView'
import useTabs, { TabDetailItem } from '../../../models/tabs'

const ScrollAnalyticWapperId = 'ScrollAnalyticWapperId'

type Props = {
  index: number
  tab: TabItem
  tabDetail: TabDetailItem
  currentPage: number
}

const TabContent = (props: Props) => {
  const { tab, tabDetail, index, currentPage } = props
  const isCurrent = currentPage === index
  const { fetchTabDetail } = useTabs()
  const isInit = tabDetail?.isInit || false
  const fetchStatus = tabDetail?.fetchStatus || FetchStatus.loading
  const contentList = tabDetail?.contentList || []

  useEffect(() => {
    if (index === 0) {
      console.log('🍏Previous props:', {
        isInit,
        index,
        tab,
        currentPage,
        tabDetail,
      })
    }

    // 清理函数用于打印旧的 props
    return () => {
      if (index === 0) {
        console.log('🍎Cleanup - Previous props:', {
          isInit,
          index,
          tab,
          currentPage,
          tabDetail,
        })
      }
    }
  }, [isInit, index, tab, currentPage, tabDetail]) // 将需要监测的 props 作为依赖

  useEffect(() => {
    if (
      !isInit &&
      // 请求当前tab两边的数据
      isCurrent &&
      tab?.id &&
      tab?.tab_type &&
      tab?.tab_type !== TabType.Recommend
    ) {
      fetchTabDetail(tab.id, tab.tab_type)
    }
  }, [currentPage])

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
        <ListItem moduleType={item.module_type} itemData={item} index={index} />
      </View>
    )
  }

  const renderContent = () => {
    if (!tabDetail) {
      return null
    }
    if (fetchStatus === FetchStatus.loading) {
      return (
        <View style={styles.content}>
          <Text style={{ textAlign: 'center', textAlignVertical: 'center' }}>
            加载中...
          </Text>
        </View>
      )
    }
    if (fetchStatus === FetchStatus.error) {
      return (
        <View style={styles.content}>
          <EmptyView
            label='噢，你的网络出国旅游了'
            renderImage={() => {
              return (
                <Image
                  style={{
                    width: xmUIEle(240),
                    height: xmUIEle(240),
                  }}
                  source={default_none_wifi}
                />
              )
            }}
          />
        </View>
      )
    }

    if (fetchStatus === FetchStatus.finished && contentList.length === 0) {
      return (
        <View style={styles.content}>
          <EmptyView
            label='这里什么都没有，要不咱们看看别的'
            renderImage={() => {
              return (
                <Image
                  style={{
                    width: xmUIEle(240),
                    height: xmUIEle(240),
                  }}
                  source={default_none_tower}
                />
              )
            }}
          />
        </View>
      )
    }

    if (fetchStatus === FetchStatus.finished && contentList.length > 0) {
      return (
        <ScrollAnalyticWapper
          id={ScrollAnalyticWapperId}
          viewStyle={{ flex: 1 }}>
          <FlashList
            data={contentList}
            bounces={false}
            keyExtractor={(_) => `${_.id}`}
            renderItem={renderItem}
            estimatedItemSize={xmUIEle(387)}
            getItemType={(_) => _.module_type}
            contentContainerStyle={{ paddingTop: xmUIEle(36) }}
          />
        </ScrollAnalyticWapper>
      )
    }

    return null
  }

  return (
    <View
      style={{
        height: Dimensions.get('window').height - 115,
        // height: Dimensions.get('window').height - playBarHeight,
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
})
