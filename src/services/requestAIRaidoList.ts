import { NativeModules } from 'react-native'

/**
 * 获取 AI 电台列表
 * @param type 电台类型（必填）: 'subscribe' | 'official'
 * @param page_no 页码，默认1
 * @param page_size 页大小，默认10
 * @param top_radio_id 置顶radio_id，可选
 */
const requestAIRaidoList = (
  type: string,
  page_no: number = 1,
  page_size: number = 20,
  top_radio_id?: number
) => {
  let url = `/customized/api/v2/ai-radios/page-by-type?type=${type}&page_no=${page_no}&page_size=${page_size}`
  if (typeof top_radio_id !== 'undefined') {
    url += `&top_radio_id=${top_radio_id}`
  }
  // if (type === 'subscribe') {
  //   return Promise.resolve(require('../mocks/radio_list_subscript.json'))
  // }
  // if (type === 'official') {
  //   return Promise.resolve(require('../mocks/radio_list_official.json'))
  // } 
  return NativeModules.Http.get({ url })
}

export default requestAIRaidoList 