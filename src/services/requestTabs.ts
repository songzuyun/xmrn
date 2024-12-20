import { NativeModules } from 'react-native'

const requestTabs = () => {
  return NativeModules.Http.get({
    url: 'customized/api/v2/new-home-page/tabs',
  })
}

export default requestTabs
