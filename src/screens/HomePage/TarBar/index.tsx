import { StyleSheet, LayoutRectangle, View } from 'react-native'
import Animated, { interpolate } from 'react-native-reanimated'
import React, { useCallback, useContext, useMemo } from 'react'
import {
  ScrollAnalyticWapper,
  ScrollEventSender,
} from '@xmly/react-native-page-analytics'
import TabBarContainer from './TabBarContainer'
import ContentTabContextNoEffect from '../../../context/contentTabContextNoEffect'
import TabBarItem from './TabBarItem'
import { TabItem } from '../../../types/tab'
import { ContentTabOffsetY, ScreenWidth } from '../../../constants'

const tabBarId = 'tab_bar'

type Props = {
  currentPage: number
  onTabBarItemPress: (item: TabItem, index: number) => void
}

const TabBar = ({ currentPage, onTabBarItemPress }: Props) => {
  const { mainTabScrollValue, contentTabOffsetYAnimationValue } = useContext(
    ContentTabContextNoEffect,
  )

  const translateY = useMemo(() => {
    return interpolate(contentTabOffsetYAnimationValue, {
      inputRange: [0, 1],
      outputRange: [0, -ContentTabOffsetY],
    })
  }, [])

  const handleTabBarItemShow = useCallback((item: TabItem, index: number) => {
    // 零播内容推荐落地页-标签  控件曝光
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
      <ScrollAnalyticWapper id={tabBarId} viewStyle={{ width: ScreenWidth }}>
        <Animated.View style={{ transform: [{ translateY }] }}>
          <TabBarContainer
            // contentContainerStyle={{ paddingLeft: 16 }}
            tabScrollValue={mainTabScrollValue}
            renderItem={renderItem}
            onScroll={handleTabBarScroll}
          />
        </Animated.View>
      </ScrollAnalyticWapper>
    </View>
  )
}

export default TabBar

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    borderWidth: 1,
    borderColor: 'red',
  },
})
