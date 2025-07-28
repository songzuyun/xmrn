import requestTabContent from '../../../../services/requestTabContent'
import { TabContentListItem } from '../../../../types/tabContent'
import { BaseControl, BaseControlOptions } from './baseControl'
import { TabItem, TabType } from '../../../../types/tab'
import { getTemplateContent, getCategory } from '../../../../services/api'


export default class CommonTabControl extends BaseControl {
  tabId: number

  constructor(options: BaseControlOptions & { tabId: number }) {
    super(options)
    this.tabId = options.tabId
    this.tabType = options.tabType
  }

  initData: () => Promise<TabContentListItem<any>[]> = async () => {
    try {
      if (this.tabType === TabType.Recommend) {
        const res = await getTemplateContent({})
        return res.data || []
      }
      if (this.tabType === TabType.AllCategory) {
        // const res = await requestTabContent({ tabId: this.tabId })
        // console.log('-----requestTabContent', JSON.parse(res));


        const response = await getCategory()
        const res = response.data
        // console.log('--------getCategory', res);

        // 过滤广播类型 type=2
        const filterRes = res.filter((item: any) => item.type === 1)

        const formatRes = [{
          id: 3513,
          module_type: 500,
          title: '',
          module_icon: '',
          module_data: { category_list: filterRes }
        }]

        return formatRes || []
      }
      // const resParsed = JSON.parse(res)
      // if (resParsed.module_list) {
      //   return resParsed.module_list
      // } else {
      //   return []
      // }
    } catch (error) {
      return []
    }
  }
}
