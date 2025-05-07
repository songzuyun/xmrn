import { NativeModules } from 'react-native'

/**
 * 订阅 AI 电台
 * @param radio_id 电台ID（必填）
 */
const requestSubscribe = (radio_id: string) => {
  const url = `/customized/api/v2/ai-radios/subscribe`
  return NativeModules.Http.post({ 
    url,
    data: { radio_id }
  })
}

export default requestSubscribe 