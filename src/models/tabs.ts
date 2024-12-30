import { create } from 'zustand'
import { TabItem, TabType } from '../types/tab'
import requestTabs from '../services/requestTabs'
import { NativeModules } from 'react-native'
import { FetchStatus } from '../types/fetchStatus'
import MyTabControl from '../screens/HomePage/TabContent/controls/myTabControl'
import CommonTabControl from '../screens/HomePage/TabContent/controls/commonTabControl'
import { TabContentListItem } from '../types/tabContent'
import { MY_TAB_DATA, RECOMMEND_TAB_DATA } from '../constants'

interface TabDetailItem {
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
    console.log(tabId, tabDetail)
    // 请求第二个接口
    NativeModules.LoadTime.trace(`secondRequest ${tabId}`)
    if (tabDetail?.isInit) {
      return
    }
    try {
      set((state) => ({
        ...state,
        tabDetails: {
          ...state.tabDetails,
          [tabId]: {
            ...state.tabDetails[tabId],
            fetchStatus: FetchStatus.loading,
          },
        },
      }))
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
          },
        },
      }))
    } finally {
      set((state) => ({
        ...state,
        tabDetails: {
          ...state.tabDetails,
          [tabId]: {
            ...state.tabDetails[tabId],
            isInit: true,
          },
        },
      }))
    }
  },

  updateUserTabDetail: async () => {
    try {
      const tabs = get().tabs
      const myTab = tabs.find((tab) => tab.tab_type === TabType.Mine)
      if (myTab) {
        const { id: tabId, tab_type: tabType } = myTab
        try {
          const list = await fetchData(tabId, tabType)
          set((state) => ({
            ...state,
            tabDetails: {
              ...state.tabDetails,
              [tabId]: {
                contentList: list,
                fetchStatus: FetchStatus.finished,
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
              },
            },
          }))
        } finally {
          // set((state) => ({
          //   ...state,
          //   tabDetails: {
          //     ...state.tabDetails,
          //     [tabId]: {
          //       ...state.tabDetails[tabId],
          //       isInit: true,
          //     },
          //   },
          // }))
        }
      }
    } catch (error) {}
  },
}))

export default useTabs
