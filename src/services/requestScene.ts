import NativeHttp from '../specs/NativeHttp'

export default (scene_id: string, scene_namespace: string, page_no: number) => {
  return NativeHttp.getRequest({url: `/customized/api/v2/scene-card/query?scene_card_id=${scene_id}&namespace=${scene_namespace}&page_no=${page_no}`})
}
