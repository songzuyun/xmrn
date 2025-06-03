import {LIST_MAX_LENGTH} from '../constants'
import NativeHttp from '../specs/NativeHttp'

// 获取历史列表
export function requestHistoryList() {
    return NativeHttp.getRequest({
        url: `api/v2/play-history/list?page_no=1&page_size=${LIST_MAX_LENGTH}`
    })
}

export function requestPlayHistory(page_no: number = 1) {
    return NativeHttp.getRequest({
        url: `api/v2/play-history/list?page_no=${page_no}&type=1`,
    })
}
