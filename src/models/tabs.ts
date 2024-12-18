import { create } from 'zustand'
import { TabItem } from '../types/tab'
import tabsData from '../mocks/tabs.json'

interface TabsState {
  tabs: TabItem[]
  setTabs: (tabs: TabItem[]) => void
}

const useTabs = create<TabsState>((set) => ({
  tabs: tabsData,
  setTabs: (tabs: TabItem[]) => {
    set(() => ({ tabs }))
  },
}))

export default useTabs
