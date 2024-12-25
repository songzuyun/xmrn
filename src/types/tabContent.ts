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
  color_top: string
  color_bottom: string
}

// 分类列表
export type TabContentCategoryList = TabContentListItem<{
  tab_list?: CategoryItemData[]
  tag_list?: CategoryItemData[]
  tags?: CategoryItemData[]
}>
export type CategoryItemData = {
  name: string
  display_name: string
  is_default_display: boolean
  category_id: number
  color_top: string
  color_bottom: string
}

// 全部分类列表
export type TabContentAllCategoryList = TabContentListItem<{
  category_list: AllCategoryItemData[]
}>
export type AllCategoryItemData = {
  id: number
  title: string
  image: string
  type: number
  enable: boolean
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

// 专辑/声音/榜单列表
export type TabContentAlbumOrTrackList = TabContentListItem<{
  album_list?: AlbumT[]
  track_list?: TrackT[]
  column_id?: number
  announcer_list?: null
  content_type?: number
  rank_id?: number
}>

// IP列表
export type TabContentIPList = TabContentListItem<{
  ip_list: IPItemData[]
}>
export type IPItemData = {
  hot_ip_name: string
  age_group_id: number
  hot_ip_icon: string
  hot_ip_id: number
}

// 订阅列表
export type TabContentSubscribeList = TabContentListItem<{
  item_list: SubscribeItemData[]
}>

// 历史列表
export type TabContentHistoryList = TabContentListItem<{
  item_list: HistoryItemData[]
}>

export type SubscribeItemData = {
  play_source: string
  id: number
  title: string
  announcer: Announcer
  category_id: number
  tags: string
  intro: string
  custom_title: string
  updated_at: number // Unix时间戳
  created_at: number // Unix时间戳
  play_count: number
  include_track_count: number
  is_finished: number
  is_records_desc: boolean
  is_paid: boolean
  cover: CoverImage
  description: string
  last_updated_track_id: number
  is_subscribed: boolean
  vip_first_status: number
  authorized_type_id: number
  left_time: number
  is_sample: boolean
  is_vip_free: boolean
  is_vip_only: boolean
  price_infos: string | null // 可能为null
  is_authorized: boolean
  is_child_vip_only: boolean
  is_child_vip_free: boolean
  is_master_class_vip_only: boolean
  is_master_class_vip_free: boolean
  subscript_configs?: Tag[] | null
  extra_info: ExtraInfo
  updated_tracks_count: number
  timeline: string | null // 可能为null
  track_update_at: number // Unix时间戳
}
export type HistoryItemData = {
  album: AlbumT
  category_id: number
  content_type: number
  device_type: number
  ended_at: number
  played_secs: number
  program: null
  radio: null
  started_at: number
  track: TrackT
  uid: number
}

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
  play_source: string | null
  id: number
  title: string
  album_id: number
  intro: string | null
  image: {
    height: number
    width: number
    url: string
  }
  play_count: number
  duration: number
  is_authorized: boolean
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

interface Announcer {
  id: number
  nickname: string
  avatar_url: string
  is_verified: boolean
  url: string | null // 可能为null
  popularity: number
  tags: string | null // 可能为null
  verify_type: number
  ptitle: string
  follower_count: number
  verified: boolean
}

interface ExtraInfo {
  ximi_album: boolean
  training_camp_album: boolean
  free_album_with_paid_track: boolean
  panoramic_sound_album: string | null
  panoramic_sound_support_types: string | null
  master_class_album: string | null
  activity_free: string | null
  car_vip_free_listen: string | null
  car_vip_free_listen_expire_time: string | null
}
