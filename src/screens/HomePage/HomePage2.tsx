import { Image, StyleSheet, View, Text, Dimensions, Platform } from 'react-native'
import React, { useContext, useEffect, useRef, useState } from 'react'
import { Touch } from '@xmly/rn-components'
import isEqual from 'lodash.isequal'
import TabBar from './TarBar'
import TabContent from './TabContent/index'
import ContentTabContextNoEffect from '../../context/contentTabContextNoEffect'
import { useSharedValue } from 'react-native-reanimated'
import useTabs from '../../models/tabs'
import { TabItem, TabType } from '../../types/tab'

import { xmCarUIEle, xmCarUIVSpace } from '../../utils/bigScreen'
import { ThemeContext } from '../../context/themeContext'
import eventReport from '../../eventReport'
import {  safetyToString } from '@xmly/rn-utils'
import { useNavigation } from '@react-navigation/native'
import { RootNavigationProps } from '../../routes/type'
import NativeLoadTime from '../../specs/NativeLoadTime'
import NativePage from '../../specs/NativePage'
import PagerView from 'react-native-pager-view'

const HomePage2 = () => {
  const theme = useContext(ThemeContext)
  const pagerRef = useRef<PagerView>(null)
  const { tabs, tabDetails, fetchTabDetail } = useTabs()
  const [currentPage, setCurrentPage] = useState(0)
  const mainTabScrollValue = 0
  const navigation = useNavigation<RootNavigationProps>()

  useEffect(() => {
    eventReport.pageViewExpo({
      tabType: safetyToString(TabType.Recommend),
    })
    NativeLoadTime.trace('HomePage2 init')
  }, [])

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
    if (pagerRef.current) {
      pagerRef.current.setPage(index)
      eventReport.contentTabClick({
        tabType: safetyToString(tab.tab_type),
        tabname: tab.tab_name,
      })

      if (tab.tab_type === TabType.AllCategory) {
        eventReport.allCategoryEntryClick()
      }
      fetchTabDetail(tab.id, tab.tab_type)
    }
  }

  const handleJumpSearch = () => {
    NativePage.start('tingcar://open?msg_type=search')
    eventReport.searchEntryClick()
  }

  const renderTabBar = (props: any) => (
    <TabBar
      currentPage={currentPage}
      onTabBarItemPress={handleTabItemPress}
    />
  )

  const renderScene = ({ route, index }: { route: any; index: number }) => {
    const tab = tabs[index]
    const tabDetail = tabDetails?.[tab.id] || null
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
  }

  return (
    <ContentTabContextNoEffect.Provider value={{ mainTabScrollValue }}>
      <View style={[styles.container, { backgroundColor: theme.bg_color }]}>
        <View style={[styles.tabHeader]}>
          <TabBar
            currentPage={currentPage}
            onTabBarItemPress={handleTabItemPress}
          />
        </View>
        <PagerView
          ref={pagerRef}
          style={styles.pagerView}
          initialPage={0}
          orientation="horizontal"
          layoutDirection="ltr"
          overdrag={true}
          overScrollMode="always"
          pageMargin={0}
          onPageSelected={(e) => {
            const newIndex = e.nativeEvent.position
            handleChangeTab({ i: newIndex, from: currentPage })
          }}
        >
          {tabs.map((tab, index) => {
            const tabDetail = tabDetails?.[tab.id] || null
            if (!tabDetail) {
              return <View style={{flex: 1, backgroundColor: 'red'}}></View>
            }
            return (
              <View 
                key={tab.id} 
                style={[
                  styles.page,
                  Platform.OS === 'android' && styles.androidPage
                ]}
                collapsable={false}
              >
                <TabContent
                  index={index}
                  tab={tab}
                  tabDetail={tabDetail}
                  currentPage={currentPage}
                  handleTabContentExpo={handleTabContentExpo}
                />
              </View>
            )
          })}
        </PagerView>
      </View>
    </ContentTabContextNoEffect.Provider>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // paddingTop: xmCarUIVSpace(44),
  },
  tabHeader: {
    height: xmCarUIEle(96),
    flexDirection: 'row',
    alignItems: 'center',
    // paddingBottom: xmCarUIVSpace(45),
    marginBottom: xmCarUIVSpace(30),
  },
  pagerView: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  androidPage: {
    elevation: 0,
    backgroundColor: 'transparent',
  },
})

export default React.memo(HomePage2, isEqual) 