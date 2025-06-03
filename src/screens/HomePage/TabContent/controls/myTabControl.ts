import { MY_TAB_USER_DATA, MY_TAB_CONTROL_DATA, SUBSCRIBE_AND_HISTORY_DATA } from '../../../../constants'
import requestSubscribeList from '../../../../services/requestSubscribeList'
import { requestHistoryList } from '../../../../services/requestHistoryList'
import { CustomModuleType } from '../../../../types/moduleType'
import { BaseControl, BaseControlOptions } from './baseControl'
import { TabContentListItem } from '../../../../types/tabContent'

export default class MyTabControl extends BaseControl {
  constructor(options: BaseControlOptions) {
    super(options)
    this.tabType = options.tabType
  }

  // 获取订阅和历史数据
  fetchSubscribeAndHistory = async () => {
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

    // 创建订阅和历史组合数据
    return {
      ...SUBSCRIBE_AND_HISTORY_DATA,
      module_data: {
        subscribe: { title: '我的订阅', item_list: subscribeList },
        history: { title: '历史播放', item_list: historyList },
      },
    } as unknown as TabContentListItem<any>;
  }

  initData = async () => {
    // 获取订阅和历史组合数据
    const subscribeAndHistoryData = await this.fetchSubscribeAndHistory();
    
    // 使用类型断言将结果转换为TabContentListItem<any>[]类型
    return [
      MY_TAB_USER_DATA,
      subscribeAndHistoryData,
      MY_TAB_CONTROL_DATA,
    ] as TabContentListItem<any>[];
  }
  
  // 刷新数据的方法，用于在userInfo变化时调用
  refreshData = async () => {
    // 只刷新订阅和历史数据
    const subscribeAndHistoryData = await this.fetchSubscribeAndHistory();
    return [
      MY_TAB_USER_DATA,
      subscribeAndHistoryData,
      MY_TAB_CONTROL_DATA,
    ] as TabContentListItem<any>[];
  }
}
