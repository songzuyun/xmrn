import {NativeModules} from "react-native";

export function requestAnnouncersAlbum(announcer_id: string, page_no: number = 1) {
    return NativeModules.Http.get({url: `api/v2/announcers/${announcer_id}/albums?page_no=${page_no}`})
}
