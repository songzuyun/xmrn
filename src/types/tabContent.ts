export type TabContentListItem<T> = {
  id: number
  module_type: number
  title: string
  module_icon: string
  module_data: T
}

// 排行榜列表
export type TabContentRankList = TabContentListItem<{
  group_type: number
  rank_list: RankItemData[]
}>
export type RankItemData = {
  rank_id: number
  rank_name: string
  cover_path: string
  content_type: number
  content_ids: null
}

// 猜你喜欢列表
export type TabContentGuessList = TabContentListItem<{
  item_list: GuessItemData[]
}>
export type GuessItemData = {
  album: AlbumT
  rec_src: string
  rec_track: string
  rec_reason: string
  category_id: number
  category_name: string
}

// 听单列表
export type TabContentListenList = TabContentListItem<{
  id: number
  name: string
  namespace: string
  scene: Scene
}>
interface Scene {
  id: number
  data: {
    body: SceneBodyItem[]
    has_more: boolean
  }
}
interface SceneBodyItem {
  biz_type: string
  ref_id: number
  album: AlbumT
  track: TrackT | null // `any` 可以根据具体情况更改为更具体的类型
}

// 专辑列表
export type TabContentAlbumList = TabContentListItem<{
  album_list: AlbumT[]
}>

// -----------------
// 通用子属性
export type AlbumT = {
  play_source: string
  id: number
  title: string
  intro: string | null
  custom_title: string
  play_count: number
  cover: CoverImage
  description: string | null
  subscript_configs?: Tag[] | null
}

export type TrackT = {
  // TODO: 待补充
}

interface CoverImage {
  small: string | null
  middle: {
    height: number
    width: number
    url: string
  }
  large: string | null
}

export type Tag = {
  type: string
  height: number
  width: number
  url: string
}

interface CoverImage {
  small: string | null
  middle: {
    height: number
    width: number
    url: string
  }
  large: string | null
}
