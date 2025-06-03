import { NativeModules } from 'react-native'
import NativeHttp from '../specs/NativeHttp'

const requestTabs = () => {
  return NativeHttp.getRequest({
    url: 'customized/api/v2/new-home-page/tabs'
  })
}

export default requestTabs
