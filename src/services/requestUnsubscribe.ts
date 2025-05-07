import { NativeModules } from 'react-native'

/**
 * 取消订阅 AI 电台
 * @param radio_id 电台ID（必填）
 */
const requestUnsubscribe = (radio_id: string) => {
  const url = `/customized/api/v2/ai-radios/unsubscribe`
  return NativeModules.Http.post({ 
    url,
    data: { radio_id }
  })
}

export default requestUnsubscribe 