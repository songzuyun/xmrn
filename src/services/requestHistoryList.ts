import {NativeModules} from 'react-native'
import {LIST_MAX_LENGTH} from '../constants'

// 获取历史列表
const requestHistoryList = () => {
    return NativeModules.Http.get({
        url: `api/v2/play-history/list?page_no=1&page_size=${LIST_MAX_LENGTH}`,
    })
}

export default requestHistoryList

export function requestPlayHistory(page_no: number = 1) {
    return NativeModules.Http.get({
        url: `api/v2/play-history/list?page_no=${page_no}&type=1`,
    })
}
