import NativeHttp from '../specs/NativeHttp'

export default (doc_id: number) => {
  const url = `customized/api/v2/ai-document/get?track_id=${doc_id}`

  return NativeHttp.getRequest({
    url: url
  })
}