import { NativeModules } from 'react-native'

const album_page_size = 20

// 获取专辑列表
const requestAlbumList = ({
  cardId,
  cardSegmentId,
  pageNo,
}: {
  cardId: number
  cardSegmentId: number
  pageNo: number
}) => {
  return NativeModules.Http.get({
    url: `customized/api/v2/get-card-content?card_id=${cardId}&card_segment_id=${cardSegmentId}&album_page_no=${pageNo}&album_page_size=${album_page_size}`,
  })
}

export default requestAlbumList

export function requestAlbumDetail(album_id: string) {
  return NativeModules.Http.get({url: `/api/v2/albums/${album_id}?extra_fields=5,6`})
}
