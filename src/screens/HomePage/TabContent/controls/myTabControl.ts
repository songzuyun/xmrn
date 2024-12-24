import { MY_TAB_HEADER_DATA } from '../../../../constants'
import requestSubscribeList from '../../../../services/requestSubscribeList'
import requestHistoryList from '../../../../services/requestHistoryList'
import { CustomModuleType } from '../../../../types/moduleType'
import { BaseControl, BaseControlOptions } from './baseControl'

export default class MyTabControl extends BaseControl {
  constructor(options: BaseControlOptions) {
    super(options)
    this.tabType = options.tabType
  }

  initData = async () => {
    let subscribeList = []
    let historyList = []
    try {
      const [subscribeListRes, historyListRes] = await Promise.all([
        requestSubscribeList(),
        requestHistoryList(),
      ])
      const subscribeListResParsed = JSON.parse(subscribeListRes)
      const historyListResParsed = JSON.parse(historyListRes)
      console.log('🐸', { subscribeListResParsed, historyListResParsed })
      if (subscribeListResParsed?.code === '200') {
        subscribeList = subscribeListResParsed.items
      }
      if (historyListResParsed?.code === '200') {
        historyList = historyListResParsed.items
      }
    } catch (error) {}
    return [
      MY_TAB_HEADER_DATA,
      {
        id: Number(CustomModuleType.MODULE_TYPE_MY_TAB_SUBSCRIBE_LIST),
        module_type: CustomModuleType.MODULE_TYPE_MY_TAB_SUBSCRIBE_LIST,
        title: '我的订阅',
        module_icon: '',
        module_data: { item_list: subscribeList },
      },
      {
        id: Number(CustomModuleType.MODULE_TYPE_MY_TAB_HISTORY_LIST),
        module_type: CustomModuleType.MODULE_TYPE_MY_TAB_HISTORY_LIST,
        title: '我的历史',
        module_icon: '',
        module_data: { item_list: historyList },
      },
    ]
  }
}
