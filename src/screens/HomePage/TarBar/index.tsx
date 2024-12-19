import { StyleSheet, LayoutRectangle, View } from 'react-native'
import React, { useCallback, useContext } from 'react'
import {
  ScrollAnalyticWapper,
  ScrollEventSender,
} from '@xmly/react-native-page-analytics'
import TabBarContainer from './TabBarContainer'
import ContentTabContextNoEffect from '../../../context/contentTabContextNoEffect'
import TabBarItem from './TabBarItem'
import { TabItem } from '../../../types/tab'
import { TabBarWidth, TabBatPaddingL } from '../../../constants'
import { xmUIHSpace } from '../../../utils/bigScreen'

const tabBarId = 'tab_bar'

type Props = {
  currentPage: number
  onTabBarItemPress: (item: TabItem, index: number) => void
}

const TabBar = ({ currentPage, onTabBarItemPress }: Props) => {
  const { mainTabScrollValue } = useContext(ContentTabContextNoEffect)

  const handleTabBarItemShow = useCallback((item: TabItem, index: number) => {
    // 控件曝光
  }, [])

  const handleTabBarScroll = () => {
    ScrollEventSender.send(tabBarId, 'scroll')
  }

  const renderItem = (
    itemData: { item: TabItem; index: number },
    onItemLayout: ({
      index,
      data,
    }: {
      index: number
      data: LayoutRectangle
    }) => void,
  ) => {
    return (
      <TabBarItem
        isCurrent={itemData.index === currentPage}
        onShow={handleTabBarItemShow}
        onItemLayout={onItemLayout}
        key={itemData.item.id}
        tab={itemData.item}
        onItemPress={onTabBarItemPress}
        index={itemData.index}
      />
    )
  }
  return (
    <View style={styles.container}>
      <ScrollAnalyticWapper id={tabBarId} viewStyle={{ width: TabBarWidth }}>
        <TabBarContainer
          contentContainerStyle={{ paddingLeft: xmUIHSpace(TabBatPaddingL) }}
          tabScrollValue={mainTabScrollValue}
          renderItem={renderItem}
          onScroll={handleTabBarScroll}
        />
      </ScrollAnalyticWapper>
    </View>
  )
}

export default TabBar

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    overflow: 'hidden',
  },
})
