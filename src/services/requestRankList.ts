import {NativeModules} from 'react-native'

// 获取排行榜专辑列表
const requestRankList = (rank_id: string, content_type: string, pageNo: number = 1) => {
    return NativeModules.Http.get({
        url: `customized/api/v2/ranks/groups?`,
    })
}

export default requestRankList

export function requestRankGroup() {
    return NativeModules.Http.get({url: `customized/api/v2/ranks/groups`})
}

export function requestRankBatch(rank_ids: string, page_no: number = 1, page_size: number = 20) {
    return NativeModules.Http.get({url: `customized/api/v2/ranks/get-batch?rank_ids=${rank_ids}&page_no=${page_no}&page_size=${page_size}`})
}

export function requestRankDetailList(rank_id: number, page_no: number, page_size: number = 20) {
    return NativeModules.Http.get({url: `customized/api/v2/ranks/content?rank_id=${rank_id}&page_no=${page_no}&page_size=${page_size}`})
}
