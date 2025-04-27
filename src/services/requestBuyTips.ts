import { NativeModules } from 'react-native'

const requestBuyTips = ({
    id,
    track_id,
    prior_login,
  }: {
    id: number
    track_id: number | null
    prior_login: boolean
  }) => {
    let url = `api/v2/pay/v4/presale/albums/${id}?prior_login=${prior_login}`
    if (track_id !== null && track_id !== undefined) {
      url += `&track_id=${track_id}`
    }
    console.log('requestBuyTips url:', url)
    return NativeModules.Http.get({
      url,
      isPay: true,
    })
  }
  
  export default requestBuyTips