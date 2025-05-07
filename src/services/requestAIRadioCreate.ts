import { NativeModules } from 'react-native'

/**
 * 创建 AI 电台
 * @param query 查询内容（必填）
 * @returns Promise with the created AI radio data
 */
const aiRadioCreate = (query: string): Promise<any> => {

  return NativeModules.Http.post({url: `customized/api/v2/ai-radios/create?query=${query}`})

}

export default aiRadioCreate