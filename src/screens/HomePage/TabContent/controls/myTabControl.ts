import { MY_TAB_USER_DATA, MY_TAB_CONTROL_DATA, SUBSCRIBE_AND_HISTORY_DATA } from '../../../../constants'
import requestSubscribeList from '../../../../services/requestSubscribeList'
import { requestHistoryList } from '../../../../services/requestHistoryList'
import { BaseControl, BaseControlOptions } from './baseControl'
import { TabContentListItem } from '../../../../types/tabContent'
import { getSubscribeList, getHistoryRecord } from "../../../../services/api";
import { LIST_MAX_LENGTH } from '../../../../constants'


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
        // requestSubscribeList(),
        // requestHistoryList(),
        getSubscribeList({ page: 1, limit: LIST_MAX_LENGTH }),
        getHistoryRecord({ page: 1, limit: LIST_MAX_LENGTH }),
      ])
      // console.log('------historyListRes', historyListRes);

      // const subscribeListResParsed = JSON.parse(subscribeListRes)
      // const historyListResParsed = JSON.parse(historyListRes)
      // console.log('🐸', { subscribeListRes, historyListResParsed })
      if (subscribeListRes?.code === 0) {
        subscribeList = subscribeListRes.data
      }
      if (historyListRes?.code === 0) {
        historyList = historyListRes.data
      }
    } catch (error) { }

    // 创建订阅和历史组合数据
    return {
      ...SUBSCRIBE_AND_HISTORY_DATA,
      module_data: {
        subscribe: { title: '我的订阅', item_list: subscribeList },
        history: { title: '播放历史', item_list: historyList },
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
