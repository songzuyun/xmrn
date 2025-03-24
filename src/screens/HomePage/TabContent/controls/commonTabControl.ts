import requestTabContent from '../../../../services/requestTabContent'
import { TabContentListItem } from '../../../../types/tabContent'
import { BaseControl, BaseControlOptions } from './baseControl'

export default class CommonTabControl extends BaseControl {
  tabId: number

  constructor(options: BaseControlOptions & { tabId: number }) {
    super(options)
    this.tabId = options.tabId
  }

  initData: () => Promise<TabContentListItem<any>[]> = async () => {
    try {
      const res = await requestTabContent({ tabId: this.tabId })
      const resParsed = JSON.parse(res)
      console.log('resParsed', resParsed)
      if (resParsed.module_list) {
        console.log('resParsed', resParsed.module_list)
        resParsed.module_list.forEach((item: any) => {
          if (item.id === 2240) {
            item.module_data.scene.data.body.forEach((item: any) => {
              console.log('item = ', item)
            })
          }
        })
        return resParsed.module_list
      } else {
        return []
      }
    } catch (error) {
      return []
    }
  }
}
