import { Image, StyleSheet, View, Text, Dimensions, PixelRatio } from 'react-native'
import React, { useContext, useEffect, useRef, useState, useCallback } from 'react'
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
import eventNewReport from '../../eventReport/eventNewReport'
import { hitSlop, safetyToString, xmUIHSpace } from '@xmly/rn-utils'
import { useNavigation, useFocusEffect } from '@react-navigation/native'
import { RootNavigationProps } from '../../routes/type'
import StatusBarView from '../../components/StatusBarView'
import NativeLoadTime from '../../specs/NativeLoadTime'
import NativePage from '../../specs/NativePage'
import ScrollableTabView from '@xmly/rn-scrollable-tab-view'
import { PageType } from '../../types/pageType';
import { SearchEntryMarginL, SearchEntryMarginR } from '../../constants'
import icon_search from '../../appImages/icon_search'
import { getContainerHeight, getContainerWidth } from '../../utils/containerSize'
import PopModal from "./PopModal";
import { getPopInfo } from "../../services/api";
import { popItemType, popLocalItemType } from "../../types/popItemType";
import { checkCurrentItem } from "../../utils/popUtil";
import useRequestStore from "../../store/useRequestStore";
import { GlobalEventEmitter } from '@xmly/rn-sdk';
import { getParamsFromUrl } from "../../utils";

const contentProps: any = {
  bounces: false,
}

const HomePage = () => {
  const theme = useContext(ThemeContext)
  const mainTabRef = useRef<any>(null)
  const { tabs, tabDetails, initialIndex } = useTabs()
  const [currentPage, setCurrentPage] = useState<number | undefined>(undefined)
  const mainTabScrollValue = useSharedValue(0)
  const navigation = useNavigation<RootNavigationProps>()
  console.log('HomePage initialIndex = ', initialIndex)

  const [showPop, setShowpop] = useState<boolean>(false)

  const popShowFinishedRef = useRef<boolean>(false)
  const schemeGoFinishedRef = useRef<boolean>(false)
  const [popData, setPopData] = useState<[popItemType] | null>(null)
  const [currentPopItem, setCurrentPopItem] = useState<popItemType>()

  const { schemeParam, commonParam } = useRequestStore()

  // 获取弹框数据
  useFocusEffect(
    useCallback(() => {
      console.log('页面聚焦');
      if (popShowFinishedRef.current) return
      if (schemeParam) {
        if (!schemeGoFinishedRef.current) return
        getPopData()
      } else {
        getPopData()
      }
      return () => {
        console.log('页面失焦');
      };
    }, [])
  );

  // 处理Scheme打开APP
  useEffect(() => {
    if (schemeParam && schemeParam.album_id) {
      schemeGoFinishedRef.current = true
      navigation.navigate('AlbumDetailPage', {
        title: '',
        albumId: Number(schemeParam.album_id),
        fromScheme: true
      })
    }
  }, [schemeParam])

  // 处理弹框展示
  useEffect(() => {
    if (!popShowFinishedRef.current && currentPage === 1 && popData) {
      setTimeout(() => {
        handleCheckPop()
      }, 1000);
      popShowFinishedRef.current = true
    }
  }, [currentPage, popData])


  useEffect(() => {
    NativePage.setPageType(PageType.PAGE_TYPE_HOME);
    return () => {
      // unsubscribeFocus()
    };
  }, []);

  useEffect(() => {
    eventReport.pageViewExpo({
      tabType: safetyToString(TabType.Recommend),
    })
    NativeLoadTime.trace('HomePage init')
  }, [])

  useEffect(() => {
    getContainerWidth().then((width) => {
      NativeLoadTime.trace('【HomePage】getContainerWidth = ' + width)
    })
    getContainerHeight().then((height) => {
      NativeLoadTime.trace('【HomePage】getContainerHeight = ' + height)
    })
    NativeLoadTime.trace(' 屏幕宽度 = ' + Dimensions.get('window').width)
    NativeLoadTime.trace(' 屏幕高度 = ' + Dimensions.get('window').height)
    NativeLoadTime.trace(' 屏幕像素密度 = ' + PixelRatio.get())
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

  // 点击vip声音，收到carsdk的购买事件后，转发给js处理跳转逻辑（直接跳转vip购买页）
  useEffect(() => {
    const purchaseListener = GlobalEventEmitter.addListener(
      'onPurchaseEvent',
      (data: string) => {
        const { album_id, track_id } = getParamsFromUrl(data)
        navigation.navigate('VipPage', {
          title: '会员中心'
        })
      }
    )
    return () => {
      console.log('🎵🎵🎵 移除事件监听器');
      purchaseListener.remove();
    };
  }, []);


  // 获取弹框数据
  const getPopData = () => {
    getPopInfo().then((res) => {
      const list: [popItemType] = res.data.map((item: popItemType) => {
        return {
          id: item.id,
          show_content_title: item.show_content_title,
          show_content_type: item.show_content_type,
          show_content_value: item.show_content_value,
          event_type: item.event_type,
          event_value: item.event_value,
          interval_duration: item.interval_duration,
          daily_max_count: item.daily_max_count
        }
      })
      setPopData(list)
    })
  }

  // 处理弹框展示
  const handleCheckPop = async () => {
    for (const [index, item] of (popData || []).entries()) {
      const result = await checkCurrentItem(item)
      if (result) {
        setCurrentPopItem(item)
        setShowpop(true)
        eventNewReport.activityExpo({ activityName: item.show_content_title, url: item.event_value, jumpType: safetyToString(item.event_type) })
        break;
      }
    }
  }

  const handleTabContentExpo = (tab: TabItem) => {
    if (tab.tab_type === TabType.Recommend) {
      // eventReport.recommendPageViewExpo()
      eventNewReport.recommendPageViewExpo()
    } else if (tab.tab_type === TabType.Mine) {
      // eventReport.myPageViewShow()
      eventNewReport.myPageViewExpo()
    } else if (
      tab.tab_type === TabType.Common ||
      tab.tab_type === TabType.AllCategory
    ) {
      // eventReport.channelPageViewExpo({
      //   channelId: safetyToString(tab.id),
      //   channelName: tab.tab_name,
      // })
      eventNewReport.categoryPageViewExpo()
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
      // eventReport.recommendPageViewExpo()
      eventNewReport.recommendPageViewExpo()
    } else if (tabs[i].tab_type === TabType.Mine) {
      // eventReport.myPageViewShow()
      eventNewReport.myPageViewExpo()
      eventNewReport.myPageExpo()
    } else if (
      tabs[i].tab_type === TabType.Common ||
      tabs[i].tab_type === TabType.AllCategory
    ) {
      // eventReport.channelPageViewExpo({
      //   channelId: safetyToString(tabs[i].id),
      //   channelName: tabs[i].tab_name,
      // })
      eventNewReport.categoryPageViewExpo()
    }

    // 离开推荐tab
    if (from == 1 && i !== 1) {
      eventNewReport.recommendPageViewExit()
    }
    // 离开我的tab
    if (from == 0 && i !== 0) {
      eventNewReport.myPageViewExit()
    }
    // 离开分类tab
    if (from == 2 && i !== 2) {
      eventNewReport.categoryPageViewExit()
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
    // NativeModules.Page.start('tingcar://open?msg_type=search')
    navigation.navigate('SearchPage', {})
    eventReport.searchEntryClick()
  }

  const handleClosePop = () => {
    setShowpop(false)
  }

  if (currentPage === undefined) {
    return null
  }
  //这里分渠道设置
  const showSearchIcon = false
  return (
    <ContentTabContextNoEffect.Provider value={{ mainTabScrollValue: mainTabScrollValue.value }}>
      <View style={[styles.container, { backgroundColor: theme.bg_color }]}>
        <StatusBarView />
        <View style={styles.tabHeader}>
          <TabBar
            currentPage={currentPage}
            onTabBarItemPress={handleTabItemPress}
          />

          {/* 搜索按钮暂时注释掉 */}
          {showSearchIcon && <Touch
            activeOpacity={1}
            hitSlop={hitSlop(5)}
            onPress={handleJumpSearch}>
            <View style={[styles.searchWrapper, { backgroundColor: theme.search_icon_bg_color }]}>
              <Image
                style={[styles.searchIcon, { tintColor: theme.tab_icon_color }]}
                source={icon_search}
              />
            </View>
          </Touch>}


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
          locked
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

        <PopModal visible={showPop} onClose={handleClosePop} item={currentPopItem} />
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
    height: xmCarUIEle(104),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    // paddingBottom: xmCarUIVSpace(45),
    marginBottom: xmCarUIVSpace(30),
  },
  searchWrapper: {
    width: xmCarUIEle(104),
    height: '100%',
    marginLeft: xmCarUIHSpace(SearchEntryMarginL),
    marginRight: xmCarUIHSpace(SearchEntryMarginR),
    backgroundColor: '#010A0A0A',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: xmCarUIEle(16),
  },
  searchIcon: {
    width: xmCarUIEle(33),
    height: xmCarUIEle(33),
    alignSelf: 'center',
    alignItems: 'center',
  },
})

export default React.memo(HomePage, isEqual)
