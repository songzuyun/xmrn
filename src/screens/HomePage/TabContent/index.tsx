import { View, Text, InteractionManager } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { TabItem } from '../../../types/tab'
import { FlashList } from '@shopify/flash-list'
import { ScrollAnalyticWapper } from '@xmly/react-native-page-analytics'
import { ScreenWidth } from '../../../constants'
import { xmUIEle } from '../../../utils/bigScreen'
import { FetchStatus } from '../../../types/fetchStatus'
import requestTabContent from '../../../services/requestTabContent'
import mockTabDetailData from '../../../mocks/tabDetail.json'
import { TabContentListItem } from '../../../types/tabContent'
import ListItem from '../ListItem'
import { ListItemType } from '../../../types/listItem'

const ScrollAnalyticWapperId = 'ScrollAnalyticWapperId'

type Props = {
  index: number
  tab: TabItem
  isCurrent: boolean
}

const TabContent = ({ tab, isCurrent }: Props) => {
  console.log(tab.tab_name, { isCurrent })

  const isInit = useRef(false)
  const [fetchStatus, setFetchStatus] = useState(FetchStatus.loading)
  const [contentList, setContentList] = useState<TabContentListItem<any>[]>([])
  useEffect(() => {
    const mInteractionManager = InteractionManager.runAfterInteractions(() => {
      if (isCurrent) {
        init()
      }
    })

    return () => {
      mInteractionManager.cancel()
    }
  }, [isCurrent])

  const init = async () => {
    if (isInit.current) return
    try {
      setFetchStatus(FetchStatus.loading)
      const list = (await fetchData()) as TabContentListItem<any>[]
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
    try {
      return mockTabDetailData.module_list
      // const res = await requestTabContent({ tabId: tab.id })
      // if (res.data) {
      //   return res.data
      // } else {
      //   return []
      // }
    } catch (error) {
      return mockTabDetailData.module_list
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
      <ListItem moduleType={item.module_type} itemData={item} index={index} />
    )
  }

  if (fetchStatus === FetchStatus.finished && contentList.length > 0) {
    return (
      <View style={{ height: '100%' }}>
        <ScrollAnalyticWapper
          id={ScrollAnalyticWapperId}
          viewStyle={{ flex: 1 }}>
          <FlashList
            data={contentList}
            keyExtractor={(_, index) => `${index}`}
            renderItem={renderItem}
            estimatedItemSize={50}
            estimatedListSize={{ width: ScreenWidth, height: 1000 }}
          />
        </ScrollAnalyticWapper>
      </View>
    )
  } else {
    return null
  }
}

export default TabContent
