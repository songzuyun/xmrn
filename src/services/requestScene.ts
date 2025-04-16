import {NativeModules} from "react-native";

export function requestSceneList(scene_id: string, scene_namespace: string, page_no: number = 1) {
    return NativeModules.Http.get({url: `/customized/api/v2/scene-card/query?scene_card_id=${scene_id}&namespace=${scene_namespace}&page_no=${page_no}`})
}
