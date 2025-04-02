import { NativeModules } from 'react-native'

const requestTabContent = ({ tabId }: { tabId: number }) => {
  return NativeModules.Http.get({
    url: `customized/api/v2/new-home-page/simple/tab-detail?tab_id=${tabId}&album_cover_type=0`,
  })
}

export default requestTabContent
