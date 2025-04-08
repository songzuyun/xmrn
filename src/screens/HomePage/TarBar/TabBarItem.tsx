import {
  View,
  Text,
  LayoutRectangle,
  LayoutChangeEvent,
  TouchableOpacity,
  StyleSheet,
} from 'react-native'
import React, { memo, useContext, useCallback } from 'react'
import { TabItem } from '../../../types/tab'
import { xmCarUIEle, xmCarUIHSpace, xmCarUIVSpace } from '../../../utils/bigScreen'
import { ThemeContext } from '../../../context/themeContext'
import isEqual from 'lodash.isequal'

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
  const theme = useContext(ThemeContext)
  
  const handlePress = useCallback(() => {
    onItemPress(tab, index)
  }, [tab, index, onItemPress])

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    onItemLayout({ index, data: event.nativeEvent.layout })
  }, [index, onItemLayout])

  const labelStyle = isCurrent 
    ? [styles.label, { color: theme.tab_active_title_color }]
    : [styles.inactiveLabel, { color: theme.tab_title_color }]

  return (
    <View 
      style={[
        styles.container,
        index === 0 
          ? { marginLeft: xmCarUIHSpace(58), marginRight: xmCarUIHSpace(48) }
          : { marginLeft: xmCarUIHSpace(37), marginRight: xmCarUIHSpace(45) }
      ]} 
      accessible={true}
      accessibilityLabel={tab.tab_name}
      accessibilityRole="tab"
      accessibilityState={{ selected: isCurrent }}
      accessibilityHint="点击切换到该标签页"
      onLayout={handleLayout}>
      <TouchableOpacity
        hitSlop={{
          left: xmCarUIHSpace(45),
          right: xmCarUIHSpace(45),
        }}
        activeOpacity={1}
        onPress={handlePress}>
        <Text
          style={labelStyle}
          numberOfLines={1}>
          {tab.tab_name}
        </Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginTop: xmCarUIVSpace(20),
  },
  label: {
    fontSize: xmCarUIEle(36),
    fontWeight: '500',
    fontFamily: 'source_hans_medium',
    lineHeight: xmCarUIEle(42),
  },
  inactiveLabel: {
    fontSize: xmCarUIEle(32),
    fontWeight: 'normal',
    fontFamily: 'source_hans_medium',
    lineHeight: xmCarUIEle(42),
  },
})

export default memo(TabBarItem, isEqual)
