import { View, Text } from 'react-native'
import React from 'react'
import { TabItem } from '../../../types/tab'
import { FlashList } from '@shopify/flash-list'
import { ScrollAnalyticWapper } from '@xmly/react-native-page-analytics'
import { ScreenWidth } from '../../../constants'
import { xmUIEle } from '../../../utils/bigScreen'

const ScrollAnalyticWapperId = 'ScrollAnalyticWapperId'

const data = new Array(20).fill({})

type Props = {
  index: number
  tab: TabItem
  isCurrent: boolean
}

const TabContent = ({ tab, isCurrent }: Props) => {
  const renderItem = ({ index }: { item: any; index: number }) => {
    return (
      <View
        style={{ height: xmUIEle(100), borderWidth: 1, borderColor: 'red' }}>
        <Text>{index} TabContent</Text>
      </View>
    )
  }

  return (
    <View style={{ height: '100%' }}>
      <ScrollAnalyticWapper id={ScrollAnalyticWapperId} viewStyle={{ flex: 1 }}>
        <FlashList
          data={data}
          keyExtractor={(_, index) => `${index}`}
          renderItem={renderItem}
          estimatedItemSize={50}
          estimatedListSize={{ width: ScreenWidth, height: 1000 }}
        />
      </ScrollAnalyticWapper>
    </View>
  )
}

export default TabContent
