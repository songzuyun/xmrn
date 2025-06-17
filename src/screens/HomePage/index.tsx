import { Image, StyleSheet, View, Text } from 'react-native'
import React, { useContext, useEffect, useRef, useState } from 'react'
import { Touch } from '@xmly/rn-components'
import isEqual from 'lodash.isequal'
import TabBar from './TarBar'
import TabContent from './TabContent/index'
import ContentTabContextNoEffect from '../../context/contentTabContextNoEffect'
import { useSharedValue } from 'react-native-reanimated'
// import ScrollableTabView from '../../lib/rn-scrollable-tab-view'
import useTabs from '../../models/tabs'
import { TabItem, TabType } from '../../types/tab'
import { xmCarUIEle, xmCarUIHSpace, xmCarUIVSpace } from '../../utils/bigScreen'
import { ThemeContext } from '../../context/themeContext'
import eventReport from '../../eventReport'
import { hitSlop, safetyToString } from '@xmly/rn-utils'
import { useNavigation } from '@react-navigation/native'
import { RootNavigationProps } from '../../routes/type'
import StatusBarView from '../../components/StatusBarView'
import NativeLoadTime from '../../specs/NativeLoadTime'
import NativePage from '../../specs/NativePage'
import ScrollableTabView from '@xmly/rn-scrollable-tab-view'

const contentProps: any = {
  bounces: false,
}

const HomePage = () => {
  const theme = useContext(ThemeContext)
  const mainTabRef = useRef<any>(null)
  const { tabs, tabDetails, initialIndex } = useTabs()
  const [currentPage, setCurrentPage] = useState<number | undefined>(undefined)
  const mainTabScrollValue = useSharedValue(0)
  console.log('HomePage initialIndex = ', initialIndex)

  useEffect(() => {
    eventReport.pageViewExpo({
      tabType: safetyToString(TabType.Recommend),
    })
    NativeLoadTime.trace('HomePage init')
  }, [])

  useEffect(() => {
    if (currentPage === undefined && initialIndex >= 0) {
      console.log('【HomePage】首次设置currentPage:', { initialIndex })
      setCurrentPage(initialIndex)
      return
    }
    
    // if (currentPage !== initialIndex) {
    //   console.log('【HomePage】currentPage将要更新:', { currentPage, initialIndex })
    //   setCurrentPage(initialIndex)
    // }
  }, [initialIndex, currentPage])

  const handleTabContentExpo = (tab: TabItem) => {
    if (tab.tab_type === TabType.Recommend) {
      eventReport.recommendPageViewExpo()
    } else if (tab.tab_type === TabType.Mine) {
      eventReport.myPageViewExpo()
    } else if (
      tab.tab_type === TabType.Common ||
      tab.tab_type === TabType.AllCategory
    ) {
      eventReport.channelPageViewExpo({
        channelId: safetyToString(tab.id),
        channelName: tab.tab_name,
      })
    }
  }

  const handleChangeTab = ({ i, from }: { i: number; from: number }) => {
    console.log('【HomePage】handleChangeTab:', { to: i, from, currentPage })
    setCurrentPage(i)
    // 第二个滑第一个是1，第一个滑第二个是2
    eventReport.contentTabScroll({
      slip: safetyToString(i - from > 0 ? 2 : 1),
    })
    if (tabs[i].tab_type === TabType.Recommend) {
      eventReport.recommendPageViewExpo()
    } else if (tabs[i].tab_type === TabType.Mine) {
      eventReport.myPageViewExpo()
    } else if (
      tabs[i].tab_type === TabType.Common ||
      tabs[i].tab_type === TabType.AllCategory
    ) {
      eventReport.channelPageViewExpo({
        channelId: safetyToString(tabs[i].id),
        channelName: tabs[i].tab_name,
      })
    }
  }

  const handleTabItemPress = (tab: TabItem, index: number) => {
    if (mainTabRef.current) {
      mainTabRef.current.goToPage(index)
      eventReport.contentTabClick({
        tabType: safetyToString(tab.tab_type),
        tabname: tab.tab_name,
      })

      if (tab.tab_type === TabType.AllCategory) {
        eventReport.allCategoryEntryClick()
      }
    }
  }

  const handleJumpSearch = () => {
    NativePage.start('tingcar://open?msg_type=search')
    eventReport.searchEntryClick()
  }
  if (currentPage === undefined) {
    return null
  }
  return (
    <ContentTabContextNoEffect.Provider value={{ mainTabScrollValue: mainTabScrollValue.value }}>
      <View style={[styles.container, { backgroundColor: theme.bg_color }]}>
        <StatusBarView />
        <View style={styles.tabHeader}>
          <TabBar
            currentPage={currentPage}
            onTabBarItemPress={handleTabItemPress}
          />

          {/* 搜索按钮暂时注释掉
          <Touch
            activeOpacity={1}
            hitSlop={hitSlop(5)}
            onPress={handleJumpSearch}>
            <View style={styles.searchWrapper}>
              <Image
                style={[styles.searchIcon, { tintColor: theme.tab_icon_color }]}
                source={icon_search}
              />
            </View>
          </Touch>
          */}

        </View>
        
        <ScrollableTabView
          ref={mainTabRef}
          style={{ flex: 1 }}
          contentProps={contentProps}
          page={currentPage}
          prerenderingSiblingsNumber={Infinity}
          initialPage={currentPage}
          onChangeTab={handleChangeTab}
          withoutTabBar
          parentAnimationValue={mainTabScrollValue}>
          {tabs.map((tab, index) => {
            const tabDetail = tabDetails?.[tab.id] || null
            if (tabDetail === null) {
              return <View key={tab.id} style={{ flex: 1 }}></View>
            }
            return (
              <TabContent
                key={tab.id}
                index={index}
                tab={tab}
                tabDetail={tabDetail}
                currentPage={currentPage}
                handleTabContentExpo={handleTabContentExpo}
              />
            )
          })}
        </ScrollableTabView>
      </View>
    </ContentTabContextNoEffect.Provider>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: xmCarUIVSpace(44),
  },
  tabHeader: {
    height: xmCarUIEle(96),
    flexDirection: 'row',
    alignItems: 'center',
    // paddingBottom: xmCarUIVSpace(45),
    marginBottom: xmCarUIVSpace(30),
  },
  // searchWrapper: {
  //   width: xmUIEle(SearchEntryWidth),
  //   marginLeft: xmUIHSpace(SearchEntryMarginL),
  //   marginRight: xmUIHSpace(SearchEntryMarginR),
  // },
  // searchIcon: {
  //   width: xmUIEle(33),
  //   height: xmUIEle(33),
  // },
})

export default React.memo(HomePage, isEqual)
