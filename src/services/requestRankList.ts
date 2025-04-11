import { NativeModules } from 'react-native'

// 获取排行榜专辑列表
const requestRankList = (rank_id: string, content_type: string, pageNo: number = 1) => {
  return NativeModules.Http.get({
    url: `/api/v2/ranks/${rank_id}?kind=${content_type}&page_no=${pageNo}&page_size=20`,
  })
}

export default requestRankList