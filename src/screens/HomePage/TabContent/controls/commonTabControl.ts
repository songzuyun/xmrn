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
        // const res = await requestTabContent({ tabId: this.tabId })
        // console.log('-----requestTabContent', JSON.parse(res));
        // const resParsed = JSON.parse(res)
        // return resParsed.module_list || []

        const { data } = await getTemplateContent({ tag: 'recommend' })
        console.log('------getTemplateContent', data);

        const formatData = data && data[0] && data[0].cards && data[0].cards.map((item: any) => {
          const { style } = item
          let formatItem;
          switch (style) {
            case "banner":
              const card_list = item.card_blocks.map((item: any) => {
                return {
                  ...item,
                }
              })
              formatItem = {
                ...item, module_type: 30, module_data: {
                  card_list
                }
              }
              break;
            case "history":
              formatItem = {
                ...item, module_type: 31, module_data: {
                  items: []
                }
              }

              break;
            case "rank":
              const rank_list = item.card_blocks.map((item: any) => {
                return {
                  ...item,
                  rank_id: item.id,
                  rank_name: item.subtitle,
                  cover_path: item.img,
                }
              })
              formatItem = {
                ...item, module_type: 23, module_data: {
                  rank_list
                }
              }
              break;
            case "1xN":
              formatItem = {
                ...item, module_type: 11, module_icon: '', media_type: 'Album', module_data: {
                  id: item.id,
                  name: item.title,
                  namespace: "Homepage",
                  scene: {
                    id: item.id,
                    data: {
                      body: [],
                      has_more: true
                    }
                  }

                }
              }
              break;
            case "2x2":
              formatItem = {
                ...item, module_type: 11, module_icon: '', media_type: 'Track', module_data: {
                  id: item.id,
                  name: item.title,
                  namespace: "Homepage",
                  scene: {
                    id: item.id,
                    data: {
                      body: [],
                      has_more: true
                    }
                  }

                }
              }
              break;
            case "recommend": // 根据历史推荐，后面走接口再添加，样式同1xN
              break;
            default:
              break;
          }
          return formatItem
        })

        const result = formatData.filter((o: any) => o)
        console.log('-------template-result', result);
        return result

      }
      if (this.tabType === TabType.AllCategory) {
        // const res = await requestTabContent({ tabId: this.tabId })
        // console.log('-----requestTabContent', JSON.parse(res));

        const { data: res } = await getCategory()
        // console.log('--------getCategory', res);

        // 过滤广播（ype=2）、儿童（ype=1 id=6）
        const filterRes = res.filter((item: any) => item.type === 1 && item.id !== 6)

        const formatRes = [{
          id: 3513,
          module_type: 500,
          title: '',
          module_icon: '',
          module_data: { category_list: filterRes }
        }]
        return formatRes || []
      }
    } catch (error) {
      return []
    }
  }
}
