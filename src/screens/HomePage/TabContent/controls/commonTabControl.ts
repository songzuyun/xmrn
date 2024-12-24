import requestTabContent from '../../../../services/requestTabContent'
import { TabContentListItem } from '../../../../types/tabContent'
import { BaseControl, BaseControlOptions, TabType } from './baseControl'

export default class CommonTabControl extends BaseControl {
  tabId: number

  constructor(options: BaseControlOptions & { tabId: number }) {
    super(options)
    this.tabType = TabType.CommonTab
    this.tabId = options.tabId
  }

  initData: () => Promise<TabContentListItem<any>[]> = async () => {
    try {
      const res = await requestTabContent({ tabId: this.tabId })
      const resParsed = JSON.parse(res)
      if (resParsed.module_list) {
        return resParsed.module_list
      } else {
        return []
      }
    } catch (error) {
      return []
    }
  }
}
