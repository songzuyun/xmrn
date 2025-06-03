import NativeHttp from '../specs/NativeHttp'

export default (announcer_id: string, page_no: number) => {
  return NativeHttp.getRequest({url: `api/v2/announcers/${announcer_id}/albums?page_no=${page_no}`})
}
