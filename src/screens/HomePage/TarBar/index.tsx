import {
  StyleSheet,
  LayoutRectangle,
  View,
  LayoutChangeEvent,
  NativeModules,
} from 'react-native'
import React, { memo, useCallback, useContext, useState, useEffect } from 'react'
import {
  ScrollAnalyticWapper,
  ScrollEventSender,
} from '@xmly/react-native-page-analytics'
import TabBarContainer from './TabBarContainer'
import ContentTabContextNoEffect from '../../../context/contentTabContextNoEffect'
import TabBarItem from './TabBarItem'
import { TabItem } from '../../../types/tab'
import { xmCarUIHSpace } from '../../../utils/bigScreen'
import useTabs from '../../../models/tabs'
import isEqual from 'lodash.isequal'
import { getContainerWidth } from '../../../utils/containerSize'

const tabBarId = 'tab_bar'

type Props = {
  currentPage: number
  onTabBarItemPress: (item: TabItem, index: number) => void
}

const TabBar = ({ currentPage, onTabBarItemPress }: Props) => {
  const { mainTabScrollValue } = useContext(ContentTabContextNoEffect)
  const { tabs } = useTabs()
  const [containerWidth, setContainerWidth] = useState(0)
  
  useEffect(() => {
    const fetchContainerWidth = async () => {
      try {
        const width = await getContainerWidth()
        setContainerWidth(width)
      } catch (error) {
        console.log('获取容器宽度失败', error)
      }
    }
    
    fetchContainerWidth()
  }, [])
  
  const handleTabBarItemShow = useCallback((item: TabItem, index: number) => {
    // 控件曝光
  }, [])

  const handleTabBarScroll = () => {
    ScrollEventSender.send(tabBarId, 'scroll')
  }

  const handleTabBarLayout = (e: LayoutChangeEvent) => {
    if (tabs.length > 0) {
      // tab 绘制完成
      NativeModules.LoadTime.trace('tabRendered')
    }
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
    <View style={styles.container} onLayout={handleTabBarLayout}>
      <ScrollAnalyticWapper id={tabBarId} viewStyle={{ width: containerWidth || 300 }}>
        <TabBarContainer
          tabScrollValue={mainTabScrollValue}
          renderItem={renderItem}
          onScroll={handleTabBarScroll}
        />
      </ScrollAnalyticWapper>
    </View>
  )
}

export default memo(TabBar, isEqual)

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    overflow: 'hidden',
    flex: 1,
  },
})
