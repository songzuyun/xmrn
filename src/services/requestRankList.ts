import NativeHttp from '../specs/NativeHttp'

// 获取排行榜专辑列表
export const requestRankList = (page_no: number) => {
    return NativeHttp.getRequest({
        url: `customized/api/v2/ranks/groups?`,
    })
}

export const requestRankGroups = () => {
    return NativeHttp.getRequest({url: `customized/api/v2/ranks/groups`})
}

export const requestRankBatch = (rank_ids: string, page_no: number = 1, page_size: number = 20) => {
    return NativeHttp.getRequest({url: `customized/api/v2/ranks/get-batch?rank_ids=${rank_ids}&page_no=${page_no}&page_size=${page_size}`})
}

export const requestRankContent = (rank_id: string, page_no: number = 1, page_size: number = 20) => {
    return NativeHttp.getRequest({url: `customized/api/v2/ranks/content?rank_id=${rank_id}&page_no=${page_no}&page_size=${page_size}`})
}

export function requestRankDetailList(rank_id: number, page_no: number = 1, page_size: number = 20) {
    return NativeHttp.getRequest({url: `customized/api/v2/ranks/content?rank_id=${rank_id}&page_no=${page_no}&page_size=${page_size}`})
}
