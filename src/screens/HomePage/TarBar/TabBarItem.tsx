import {
  View,
  Text,
  LayoutRectangle,
  LayoutChangeEvent,
  TouchableOpacity,
  StyleSheet,
} from 'react-native'
import React from 'react'
import { TabItem } from '../../../types/tab'
import { xmUIEle, xmUIHSpace } from '../../../utils/bigScreen'

type Props = {
  isCurrent: boolean
  tab: TabItem
  index: number
  onItemPress: (item: TabItem, index: number) => void
  onShow: (item: TabItem, index: number) => void
  onItemLayout: ({
    index,
    data,
  }: {
    index: number
    data: LayoutRectangle
  }) => void
}

const TabBarItem = ({
  isCurrent,
  tab,
  index,
  onItemPress,
  onShow,
  onItemLayout,
}: Props) => {
  const handlePress = () => {
    onItemPress(tab, index)
  }

  const handleLayout = (event: LayoutChangeEvent) => {
    onItemLayout({ index, data: event.nativeEvent.layout })
  }
  return (
    <View style={styles.container} onLayout={handleLayout}>
      <TouchableOpacity activeOpacity={1} onPress={handlePress}>
        <Text
          style={[
            styles.label,
            { color: isCurrent ? '#131313' : 'rgba(68, 68, 68, 0.8)' },
          ]}
          numberOfLines={1}>
          {tab.tab_name}
        </Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: xmUIHSpace(58),
  },
  label: {
    fontSize: xmUIEle(28),
    fontWeight: '500',
    lineHeight: xmUIEle(42),
  },
})

export default TabBarItem
