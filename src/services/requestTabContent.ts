import NativeHttp from '../specs/NativeHttp'

export default ({ tabId }: { tabId: number }) => {
  return NativeHttp.getRequest({
    url: `customized/api/v2/new-home-page/simple/tab-detail?tab_id=${tabId}&album_cover_type=0`
  })
}