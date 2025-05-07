import { NativeModules } from 'react-native'

/**
 * 获取 AI 电台的剧集列表
 * @param radio_id 电台ID（必填）
 * @returns Promise with the AI radio episode data
 */
const getAIRaidoEpisode = (radio_id: string): Promise<any> => {
  const url = `/customized/api/v2/ai-radios/get-episode-by-radio-id?radio_id=${radio_id}`
  return NativeModules.Http.get({ url })
}

export default getAIRaidoEpisode 