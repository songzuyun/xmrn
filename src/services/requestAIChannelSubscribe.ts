import { NativeModules } from 'react-native'
import NativeHttp from '../specs/NativeHttp'

/**
 * 订阅 AI 电台
 * @param radio_id 电台ID（必填）
 */
const requestAIChannelSubscribe = (radio_id: string) => {
  try {
    const response = NativeHttp.postRequest({
      url: `customized/api/v2/ai-radios/subscribe?radio_id=${radio_id}`
    });
    return response;
  } catch (error) {
    console.error('Unsubscribe AI channel failed:', error);
    throw error;
  }
}

export default requestAIChannelSubscribe 