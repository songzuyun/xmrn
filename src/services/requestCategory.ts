import {NativeModules} from "react-native";
import NativeHttp from '../specs/NativeHttp'

export function requestCategory(category_id: string) {
    return NativeHttp.getRequest({url: `customized/api/v2/album-categories/${category_id}/detail`})
}

export function requestCategoryAlbum(category_id: string, sort_type: string = 'hottest', attr_id?: string, page_no: number = 1) {
    if (attr_id) {
        return NativeHttp.getRequest({url: `customized/api/v2/album-categories/${category_id}/albums?sort=${sort_type}&metadata_attributes=${attr_id}&page_no=${page_no}`})
    } else {
        return NativeHttp.getRequest({url: `customized/api/v2/album-categories/${category_id}/albums?sort=${sort_type}&page_no=${page_no}`})
    }
}
