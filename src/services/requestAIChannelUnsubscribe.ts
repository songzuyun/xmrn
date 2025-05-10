import { NativeModules } from 'react-native'

/**
 * 取消订阅 AI 电台
 * @param radio_id 电台ID（必填）
 * @returns Promise<{status: number, data: any}>
 */
const requestAIChannelUnsubscribe = async (radio_id: string) => {
  try {
    const response = await NativeModules.Http.post({
      url: `customized/api/v2/ai-radios/unsubscribe?radio_id=${radio_id}`
    });
    return response;
  } catch (error) {
    console.error('Unsubscribe AI channel failed:', error);
    throw error;
  }
}

export default requestAIChannelUnsubscribe 