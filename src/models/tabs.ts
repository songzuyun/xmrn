import { create } from 'zustand'
import { TabItem, TabType } from '../types/tab'
import requestTabs from '../services/requestTabs'
import { NativeModules } from 'react-native'
import { FetchStatus } from '../types/fetchStatus'
import MyTabControl from '../screens/HomePage/TabContent/controls/myTabControl'
import CommonTabControl from '../screens/HomePage/TabContent/controls/commonTabControl'
import { TabContentListItem } from '../types/tabContent'
import { MY_TAB_DATA, RECOMMEND_TAB_DATA } from '../constants'

export interface TabDetailItem {
  contentList: TabContentListItem<any>[]
  isInit: boolean
  fetchStatus: FetchStatus
}

interface TabsState {
  tabs: TabItem[]
  tabDetails: { [key: string]: TabDetailItem }
  fetchTabsData: () => Promise<void>
  fetchTabDetail: (tabId: number, tabType: TabType) => Promise<void>
  updateUserTabDetail: () => Promise<void>
}

const fetchData = async (tabId: number, tabType: TabType) => {
  console.log('发起请求', tabId, tabType)

  let controller
  switch (tabType) {
    // 我的tab
    case TabType.Mine:
      controller = new MyTabControl({ tabType: tabType })
      break
    default:
      controller = new CommonTabControl({
        tabType: tabType,
        tabId: tabId,
      })
      break
  }

  return controller.initData()
}

const useTabs = create<TabsState>((set, get) => ({
  tabs: [RECOMMEND_TAB_DATA, MY_TAB_DATA], //初始值：要么0个，要么至少两个
  tabDetails: {},
  fetchTabsData: async () => {
    try {
      const res = await requestTabs()
      NativeModules.LoadTime.trace('firstResponse')
      const resParsed: TabItem[] = (JSON.parse(res) || [])?.filter(
        (tab: TabItem) => tab.tab_type !== TabType.Radio,
      )
      console.log('🐱tabs', { resParsed })
      if (resParsed.length > 0) {
        set(() => ({ tabs: resParsed }))
        let tabDetails: any = {}
        resParsed.forEach((tab) => {
          tabDetails[`${tab.id}`] = {
            contentList: [],
            isInit: false,
            fetchStatus: FetchStatus.loading,
          }
        })

        // 初始化tab详情数据结构
        set(() => ({ tabDetails }))

        // 默认选中推荐tab，并加载详情数据
        const initialTab = resParsed.find(
          (tab) => tab.tab_type === TabType.Recommend,
        )

        console.log({ initialTab })

        if (initialTab?.id && initialTab.tab_type) {
          await get().fetchTabDetail(initialTab.id, initialTab.tab_type)
        }
      }
    } catch (error) {
      console.log('error', error)
    }
  },
  fetchTabDetail: async (tabId: number, tabType: TabType) => {
    const tabDetail = get().tabDetails[`${tabId}`]
    // 请求第二个接口
    NativeModules.LoadTime.trace(`secondRequest ${tabId}`)
    if (!tabDetail?.isInit) {
      try {
        const list = await fetchData(tabId, tabType)
        // 第二个接口请求完成
        NativeModules.LoadTime.trace(`secondResponse tabId:${tabId}`)
        console.log('🐶list', list)
        set((state) => ({
          ...state,
          tabDetails: {
            ...state.tabDetails,
            [tabId]: {
              contentList: list,
              fetchStatus: FetchStatus.finished,
              isInit: true,
            },
          },
        }))
      } catch (err) {
        console.log('error', err)
        set((state) => ({
          ...state,
          tabDetails: {
            ...state.tabDetails,
            [tabId]: {
              ...state.tabDetails[tabId],
              fetchStatus: FetchStatus.error,
              isInit: true,
            },
          },
        }))
      }
    }
  },

  updateUserTabDetail: async () => {
    try {
      const tabs = get().tabs
      const tabDetails = get().tabDetails
      const tabsNeedFetch: TabItem[] = []

      tabs.forEach(async (tab) => {
        const tabDetail = tabDetails[`${tab.id}`]
        console.log(
          '🥝🥝🥝',
          tab.tab_name,
          tabDetail.isInit,
          tabDetail.fetchStatus,
        )

        if (tabDetail?.isInit) {
          tabsNeedFetch.push(tab)
        }
      })

      const resArray = await Promise.all(
        tabsNeedFetch.map((tab) => fetchData(tab.id, tab.tab_type)),
      )
      console.log({ resArray })
      const newTabDetails: { [key: string]: TabDetailItem } = {}
      tabsNeedFetch.map((_tab, _index) => {
        newTabDetails[`${_tab.id}`] = {
          contentList: resArray[_index],
          fetchStatus: FetchStatus.finished,
          isInit: true,
        } as TabDetailItem
      })

      console.log(newTabDetails)

      set((state) => ({
        ...state,
        tabDetails: {
          ...state.tabDetails,
          ...newTabDetails,
        },
      }))
    } catch (error) {}
  },
}))

export default useTabs
