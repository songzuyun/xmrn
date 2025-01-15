import { AlbumT, TrackT } from './tabContent'

export enum CardContentType {
  Track = 1, //声音
  Album = 2, //专辑
  AlbumTrack = 3, //声音+专辑
  Live = 4, //直播
}
export type CardContentData = {
  content_type: CardContentType
  track_list?: TrackT[]
  album_items_result?: PageData<AlbumT>
  live?: CardLiveVo
}

export type PageData<T> = {
  code: string
  msg: string
  sub_code: string
  total: number
  page_no: number
  page_size: number
  pages: number
  items: T[]
}

// TODO:暂不支持直播类型
export type CardLiveVo = any
