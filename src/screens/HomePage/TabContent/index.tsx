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
import { GlobalEventEmitter } from '@xmly/rn-sdk'

const ScrollAnalyticWapperId = 'ScrollAnalyticWapperId'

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
    if (
      !isInit &&
      isCurrent &&
      tab?.id &&
      tab?.tab_type !== TabType.Recommend
    ) {
      fetchTabDetail(tab.id, tab.tab_type)
    }
  }, [currentPage])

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

  const renderContent = () => {
    if (!tabDetail) {
      return null
    }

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
              handleRetry={handleRetry}
            />
          </View>
        )}

        {fetchStatus === FetchStatus.finished && contentList.length === 0 && (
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
        )}

        {fetchStatus === FetchStatus.finished && contentList.length > 0 && (
          <FlashList
            data={contentList}
            bounces={false}
            keyExtractor={(_) => `${_.id}`}
            renderItem={renderItem}
            estimatedItemSize={xmUIEle(387)}
            getItemType={(_) => _.module_type}
            contentContainerStyle={{ paddingTop: xmUIEle(36) }}
          />
        )}
      </ScrollAnalyticWapper>
    )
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
