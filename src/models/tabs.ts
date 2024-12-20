import { create } from 'zustand'
import { TabItem } from '../types/tab'
import tabsData from '../mocks/tabs.json'
import requestTabs from '../services/requestTabs'
import { NativeModules } from 'react-native'

interface TabsState {
  tabs: TabItem[]
  fetchTabsData: () => Promise<void>
}

const useTabs = create<TabsState>((set) => ({
  tabs: [],
  fetchTabsData: async () => {
    try {
      const res = await requestTabs()
      NativeModules.LoadTime.trace('firstResponse')
      const resParsed = JSON.parse(res)
      console.log('🐱tabs', { resParsed })
      if (resParsed.length > 0) {
        set(() => ({ tabs: tabsData }))
      }
    } catch (error) {
      console.log('error', error)
    }
  },
}))

export default useTabs
