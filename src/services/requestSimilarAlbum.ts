import {NativeModules} from "react-native";
import NativeHttp from '../specs/NativeHttp'

export function requestSimilarAlbum(album_id: string, page_no: number = 1) {
    return NativeHttp.getRequest({url: `/customized/api/v2/recommend/similar-album?album_id=${album_id}&page_no=${page_no}`})
}
