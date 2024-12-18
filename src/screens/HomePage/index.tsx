import { StyleProp, View, ViewStyle } from 'react-native'
import React, { useCallback, useMemo, useRef, useState } from 'react'
import isEqual from 'lodash.isequal'
import TabBar from './TarBar'
import TabContent from './TabContent'
import ContentTabContextNoEffect from '../../context/contentTabContextNoEffect'
import { Easing, useValue } from 'react-native-reanimated'
import { withTimingTransition } from '../../utils/animations/transitions'
import ScrollableTabView from '../../lib/rn-scrollable-tab-view'
import useTabs from '../../models/tabs'
import { TabItem } from '../../types/tab'

const contentProps: any = {
  bounces: false,
}

const ScrollableTabViewStyle: StyleProp<ViewStyle> = {}

const HomePage = () => {
  const mainTabRef = useRef<any>(null)
  const { tabs } = useTabs()
  const [currentPage, setCurrentPage] = useState(0)
  const mainTabScrollValue = useValue(0)
  const animationState = useValue<0 | 1>(0)
  const contentTabOffsetYAnimationValue = useMemo(
    () =>
      withTimingTransition(animationState, {
        duration: 300,
        easing: Easing.out(Easing.ease),
      }),
    [],
  )

  const handleChangeTab = useCallback(({ i }: { i: number }) => {
    setCurrentPage(i)
  }, [])

  const handleTabItemPress = (tab: TabItem, index: number) => {
    if (mainTabRef.current) {
      mainTabRef.current.goToPage(index)
    }
  }

  return (
    <ContentTabContextNoEffect.Provider
      value={{
        mainTabScrollValue,
        contentTabOffsetYAnimationValue,
      }}>
      <View style={{ flex: 1 }}>
        <TabBar
          currentPage={currentPage}
          onTabBarItemPress={handleTabItemPress}
        />
        <ScrollableTabView
          style={ScrollableTabViewStyle}
          ref={mainTabRef}
          contentProps={contentProps}
          page={currentPage}
          prerenderingSiblingsNumber={1} // 预渲染所有子tab
          initialPage={0}
          onChangeTab={handleChangeTab}
          withoutTabBar
          parentAnimationValue={mainTabScrollValue}>
          {tabs.map((tab, index) => (
            <TabContent
              key={tab.id}
              index={index}
              tab={tab}
              isCurrent={currentPage === index}
            />
          ))}
        </ScrollableTabView>
      </View>
    </ContentTabContextNoEffect.Provider>
  )
}

export default React.memo(HomePage, isEqual)
