import {
  View,
  Dimensions,
  NativeModules,
  LayoutChangeEvent,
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

const ScrollAnalyticWapperId = 'ScrollAnalyticWapperId'

type Props = {
  index: number
  tab: TabItem
  isCurrent: boolean
}

const TabContent = ({ tab, isCurrent, index }: Props) => {
  const isInit = useRef(false)
  const [fetchStatus, setFetchStatus] = useState(FetchStatus.loading)
  const [contentList, setContentList] = useState<TabContentListItem<any>[]>([])
  useEffect(() => {
    if (isCurrent) {
      console.log(tab.tab_name, { isCurrent })
      // 请求第二个接口
      NativeModules.LoadTime.trace(`secondRequest ${index}`)
      requestAnimationFrame(() => {
        init()
      })
    }
  }, [isCurrent])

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

  return (
    <View
      style={{
        height: Dimensions.get('window').height - 115,
        // height: Dimensions.get('window').height - playBarHeight,
      }}>
      <ScrollAnalyticWapper id={ScrollAnalyticWapperId} viewStyle={{ flex: 1 }}>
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
    </View>
  )
}

export default memo(TabContent, isEqual)

console.log('🦆🦆🦆', xmUIEle(208))
