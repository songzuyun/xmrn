import NativeHttp from '../specs/NativeHttp'
import {LIST_MAX_LENGTH} from '../constants'

// 获取订阅列表
export const requestSubscribeList = () => {
    return NativeHttp.getRequest({
        url: `api/v2/subscribe/list?page_no=1&page_size=${LIST_MAX_LENGTH}`,
    })
}

export default requestSubscribeList

export function requestMySubscribeList(page_no: number = 1, filterType: 'default' | 'recentUpdate' | 'newSubscribe' = 'default') {
    return NativeHttp.getRequest({
        url: `api/v2/subscribe/list?page_no=${page_no}&sort=${filterType}`,
    })
}
