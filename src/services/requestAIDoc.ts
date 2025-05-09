import { NativeModules } from 'react-native'

const requestAIDoc = ({
    track_id,
  }: {
    track_id: number
  }) => {
    let url = `customized/api/v2/ai-document/get?track_id=${track_id}`
    console.log('requestBuyTips url:', url)
    return NativeModules.Http.get({
      url
    })
  }
  
  export default requestAIDoc