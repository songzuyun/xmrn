import { NativeModules } from 'react-native'
// 精选搜索接口
const requestSearchList = (keyword: string) => {
  return NativeModules.Http.get({
    url: `customized/api/v2/search/chosen?q=${encodeURIComponent(keyword)}`,
  })
}

// 搜索联想词接口
const requestSuggestWords = (keyword: string, pageNo: number = 1, pageSize: number = 10) => {
  return NativeModules.Http.get({
    url: `customized/api/v2/search/suggest-words?q=${encodeURIComponent(keyword)}&page_no=${pageNo}&page_size=${pageSize}`,
  })
}

// 搜索热词接口
const requestHotWords = (top: number = 20, categoryId?: string) => {
  let url = `customized/api/v2/search/hot-words?top=${top}`
  if (categoryId) {
    url += `&category_id=${categoryId}`
  }
  return NativeModules.Http.get({
    url,
  })
}

// 搜索专辑接口
const requestSearchAlbums = (keyword: string, pageNo: number = 1, pageSize: number = 10) => {
  return NativeModules.Http.get({
    url: `customized/api/v2/search/albums?q=${encodeURIComponent(keyword)}&page_no=${pageNo}&page_size=${pageSize}`,
  })
}

// 搜索音频接口
const requestSearchTracks = (keyword: string, pageNo: number = 1, pageSize: number = 10) => {
  return NativeModules.Http.get({
    url: `customized/api/v2/search/tracks?q=${encodeURIComponent(keyword)}&page_no=${pageNo}&page_size=${pageSize}`,
  })
}

// 搜索电台接口
const requestSearchRadios = (keyword: string, pageNo: number = 1, pageSize: number = 10) => {
  return NativeModules.Http.get({
    url: `customized/api/v2/search/radios?q=${encodeURIComponent(keyword)}&page_no=${pageNo}&page_size=${pageSize}`,
  })
}

// 搜索直播接口
const requestSearchLives = (keyword: string, pageNo: number = 1, pageSize: number = 10) => {
  return NativeModules.Http.get({
    url: `customized/api/v2/search/lives?q=${encodeURIComponent(keyword)}&page_no=${pageNo}&page_size=${pageSize}`,
  })
}

// 搜索主播接口
const requestSearchUsers = (keyword: string, pageNo: number = 1, pageSize: number = 10) => {
  return NativeModules.Http.get({
    url: `customized/api/v2/search/users?q=${encodeURIComponent(keyword)}&page_no=${pageNo}&page_size=${pageSize}`,
  })
}

export { requestSearchList, requestSuggestWords, requestHotWords, requestSearchAlbums, requestSearchTracks, requestSearchRadios, requestSearchLives, requestSearchUsers }
