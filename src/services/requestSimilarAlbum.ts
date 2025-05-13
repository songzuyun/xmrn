import {NativeModules} from "react-native";

export function requestSimilarAlbum(album_id: string, page_no: number = 1) {
    return NativeModules.Http.get({url: `/customized/api/v2/recommend/similar-album?album_id=${album_id}&page_no=${page_no}`})
}
