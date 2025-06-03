import {NativeModules} from 'react-native'
import NativeHttp from '../specs/NativeHttp'
import {LIST_MAX_LENGTH} from '../constants'

// 获取已购列表
const requestPurchaseList = () => {
    return NativeHttp.getRequest({
        url: `api/v2/subscribe/list?page_no=1&page_size=${LIST_MAX_LENGTH}`,
    })
}

export default requestPurchaseList

export function requestMyPurchaseList(page_no: number = 1) {
  return NativeHttp.getRequest({
    url: `api/v2/pay/get-bought-albums-with-page?page_no=${page_no}&page_size=20`
  })
}
