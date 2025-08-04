import { create } from 'zustand'
import { TabItem, TabType } from '../types/tab'
import requestTabs from '../services/requestTabs'
import { NativeModules } from 'react-native'
import { FetchStatus } from '../types/fetchStatus'
import MyTabControl from '../screens/HomePage/TabContent/controls/myTabControl'
import CommonTabControl from '../screens/HomePage/TabContent/controls/commonTabControl'
import { TabContentListItem } from '../types/tabContent'
import { MY_TAB_DATA, RECOMMEND_TAB_DATA } from '../constants'
import NativeLoadTime from '../specs/NativeLoadTime'

export interface TabDetailItem {
  contentList: TabContentListItem<any>[]
  isInit: boolean
  fetchStatus: FetchStatus
}

interface TabsState {
  tabs: TabItem[]
  tabDetails: { [key: string]: TabDetailItem }
  initialIndex: number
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
  initialIndex: -1,
  tabDetails: {},
  fetchTabsData: async () => {
    try {
      // const res = await requestTabs()

      // iot业务默认我的/推荐/分类三个tab，不需要走接口，启动id和tab_type固定，不能随意修改
      const res = [
        {
          "id": 1338,
          "tab_type": 0,
          "tab_name": "我的",
          "tab_icon": "",
          "tab_icon_small": "",
          "tab_icon_small_unselected": "",
          "corner_mark_url": null
        },
        {
          "id": 1339,
          "tab_type": 1,
          "tab_name": "推荐",
          "tab_icon": "",
          "tab_icon_small": "",
          "tab_icon_small_unselected": "",
          "corner_mark_url": null
        },
        {
          "id": 1340,
          "tab_type": 5,
          "tab_name": "分类",
          "tab_icon": "",
          "tab_icon_small": "",
          "tab_icon_small_unselected": "",
          "corner_mark_url": null
        }
      ]

      NativeLoadTime.trace('firstResponse')
      const resParsed: TabItem[] = (res || [])?.filter(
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
        const initialTabIndex = resParsed.findIndex(
          (tab) => tab.tab_type === TabType.Recommend,
        )
        const initialTab = initialTabIndex !== -1 ? resParsed[initialTabIndex] : undefined
        set(() => ({ initialIndex: initialTabIndex }))

        console.log('initialTab index = ', initialTabIndex)
        console.log('initialTab = ', initialTab?.tab_name, initialTab?.id)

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
    NativeLoadTime.trace(`secondRequest ${tabId}`)
    if (!tabDetail?.isInit) {
      try {
        const list = await fetchData(tabId, tabType)
        // 第二个接口请求完成
        NativeLoadTime.trace(`secondResponse tabId:${tabId}`)
        // console.log('🐶list', list)
        set((state) => ({
          ...state,
          tabDetails: {
            ...state.tabDetails,
            [tabId]: {
              contentList: list,
              fetchStatus: list.length > 0 ? FetchStatus.finished : FetchStatus.error,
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
      }
    }
  },

  updateUserTabDetail: async () => {
    try {
      const tabs = get().tabs
      const tabDetails = get().tabDetails
      const tabsNeedFetch: TabItem[] = []

      // 寻找MyTab，使用refreshData方法更新数据
      const myTab = tabs.find(tab => tab.tab_type === TabType.Mine)
      if (myTab) {
        try {
          // 创建控制器
          const myTabControl = new MyTabControl({ tabType: TabType.Mine })
          // 使用refreshData方法获取最新数据
          const updatedData = await myTabControl.refreshData()

          // 更新状态
          set((state) => ({
            ...state,
            tabDetails: {
              ...state.tabDetails,
              [myTab.id]: {
                contentList: updatedData,
                fetchStatus: FetchStatus.finished,
              } as TabDetailItem
            },
          }))
        } catch (error) {
          console.error('更新我的页面数据失败', error)
        }
      }

      // // 处理其他需要刷新的tab
      // tabs.forEach(async (tab) => {
      //   // 跳过已经处理的MyTab
      //   if (tab.tab_type === TabType.Mine) return

      //   const tabDetail = tabDetails[`${tab.id}`]
      //   if (tabDetail?.isInit) {
      //     tabsNeedFetch.push(tab)
      //   }
      // })

      // if (tabsNeedFetch.length === 0) return

      // const resArray = await Promise.all(
      //   tabsNeedFetch.map((tab) => fetchData(tab.id, tab.tab_type)),
      // )
      // const newTabDetails: { [key: string]: TabDetailItem } = {}
      // tabsNeedFetch.map((_tab, _index) => {
      //   newTabDetails[`${_tab.id}`] = {
      //     contentList: resArray[_index],
      //     fetchStatus: FetchStatus.finished,
      //   } as TabDetailItem
      // })

      // set((state) => ({
      //   ...state,
      //   tabDetails: {
      //     ...state.tabDetails,
      //     ...newTabDetails,
      //   },
      // }))
    } catch (error) { }
  },
}))

export default useTabs
