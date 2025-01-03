import { click, event, pageView } from '@xmly/xmlog-rn'
import useTabs from '../models/tabs'
import { TabType } from '../types/tab'
import { safetyToString } from '@xmly/rn-utils'

export default {
  // 首页 页面展示
  pageViewExpo: (data: { tabType: string }) => {
    pageView(60666, 'homePage', { ...data })
  },
  // 首页-搜索入口 点击事件
  searchEntryClick: () => {
    click(60668, undefined, {
      currPage: 'homePage',
    })
  },
  // 首页-内容tab	点击事件
  contentTabClick: (data: { tabType: string; tabname: string }) => {
    click(60670, undefined, {
      ...data,
      currPage: 'homePage',
    })
  },
  // 首页-内容tab	手势滑动事件
  contentTabScroll: (data: { slip: string /** 1：左滑 2：右滑 */ }) => {
    event(60671, 'handSlip', {
      ...data,
      currPage: 'homePage	',
    })
  },
  // 首页-全部分类入口	点击事件
  allCategoryEntryClick: () => {
    click(60672, undefined, {
      currPage: 'homePage',
    })
  },
  // 首页-全部分类页 点击事件
  allCategoryClick: () => {
    const tabs = useTabs.getState().tabs
    const tab = tabs.find((_tab) => _tab.tab_type === TabType.AllCategory)
    click(60673, undefined, {
      tabType: safetyToString(tab?.tab_type),
      tabname: safetyToString(tab?.tab_name),
      currPage: 'homePage',
    })
  },
  // 推荐页	页面展示
  recommendPageViewExpo: () => {
    pageView(60679, 'commendPage')
  },
}
