import {
  Image,
  Text,
  View,
  Dimensions,
  NativeModules,
  LayoutChangeEvent,
  StyleSheet,
} from 'react-native'
import React, { memo, useEffect, useRef, useState } from 'react'
import { TabItem } from '../../../types/tab'
import { FlashList } from '@shopify/flash-list'
import { ScrollAnalyticWapper } from '@xmly/react-native-page-analytics'
import { xmUIEle } from '../../../utils/bigScreen'
import { FetchStatus } from '../../../types/fetchStatus'
import { TabContentListItem } from '../../../types/tabContent'
import ListItem from '../ListItem'
import isEqual from 'lodash.isequal'
import MyTabControl from './controls/myTabControl'
import { TabType } from './controls/baseControl'
import CommonTabControl from './controls/commonTabControl'
import default_none_tower from '../../../appImages/default_none_tower'
import EmptyView from '../../../components/EmptyView'

const ScrollAnalyticWapperId = 'ScrollAnalyticWapperId'

type Props = {
  index: number
  tab: TabItem
  isCurrent: boolean
  currentPage: number
}

const TabContent = ({ tab, isCurrent, index, currentPage }: Props) => {
  const isInit = useRef(false)
  const [fetchStatus, setFetchStatus] = useState(FetchStatus.loading)
  const [contentList, setContentList] = useState<TabContentListItem<any>[]>([])
  useEffect(() => {
    if (
      // !isInit.current &&
      // 请求当前tab两边的数据
      isCurrent ||
      currentPage - index === 1 ||
      currentPage - index === -1
    ) {
      console.log(tab.tab_name, { isCurrent })
      // 请求第二个接口
      NativeModules.LoadTime.trace(`secondRequest ${index}`)
      requestAnimationFrame(() => {
        init()
      })
    }
  }, [isCurrent, currentPage])

  const init = async () => {
    if (isInit.current) {
      return
    }
    try {
      setFetchStatus(FetchStatus.loading)
      const list = await fetchData()
      // 第二个接口请求完成
      NativeModules.LoadTime.trace(`secondResponse ${index}`)
      console.log('🐶list', list)
      setContentList(list)
      setFetchStatus(FetchStatus.finished)
    } catch (err) {
      setFetchStatus(FetchStatus.error)
      console.log(err)
    } finally {
      isInit.current = true
    }
  }

  const fetchData = async () => {
    let controller
    switch (tab.tab_type) {
      // 我的tab
      case 0:
        controller = new MyTabControl({ tabType: TabType.MyTab })
        break
      default:
        controller = new CommonTabControl({
          tabType: TabType.CommonTab,
          tabId: tab.id,
        })
        break
    }

    return controller.initData()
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
        <ListItem moduleType={item.module_type} itemData={item} index={index} />
      </View>
    )
  }

  const renderContent = () => {
    if (fetchStatus === FetchStatus.loading) {
      return (
        <View style={styles.content}>
          <Text>加载中...</Text>
        </View>
      )
    }
    if (fetchStatus === FetchStatus.error) {
      return (
        <View style={styles.content}>
          <Text>请求失败，请稍后重试</Text>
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
                    width: xmUIEle(120),
                    height: xmUIEle(120),
                    marginBottom: xmUIEle(17),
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
          viewStyle={{ flex: 1, borderColor: 'blue', borderWidth: 1 }}>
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
    borderColor: 'red',
    borderWidth: 1,
  },
})
