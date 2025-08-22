import {ModuleType} from './moduleType'
import {PageData} from "./cardContent";

export type TabContentListItem<T> = {
    id: number
    module_type: ModuleType
    title: string
    module_icon: string
    module_data: T
    media_type: string
    jump_value: string | number
}

// Banner列表
export type TabContentBannerList = TabContentListItem<{
    card_list: BannerItemData[]
}>

export enum BannerCardType {
    CARD = 1, // 1 - 卡片
    PAID_GUIDE = 2, // 2 - 付费引导
    LOGIN_GUIDE = 3, // 3 - 登录引导
    H5 = 4, // 4 - H5
    CHANNEL_PAGE = 5, // 5 - 频道页
    VIP_SVIP = 6, // 6 - VIP/SVIP
    CHILD_VIP = 7, // 7 - 儿童VIP
    AI_RADIO = 8, // 8 - AI 电台频道
    AI_RADIO_LIST = 10, // 10 - AI 电台频道列表
}

export type AiRadioEntry = {
    title: string;
    sub_title: string;
    bg_image: string;
    btn_image: string;
}

export type BannerItemData = {
    type: BannerCardType
    card?: CardItemData
    image: string | null
    item_id: string | null
    link: string | null
    tab_id: string | null
    tab_type: string | null
    vip_info: string | null
    track: TrackT
    ai_radio_info: AiRadioInfo | null
    ai_radio_entry?: AiRadioEntry
    title?: string
    subtitle?: string
    img?: string
    jump_type?: string
    jump_value?: number | string
    metadata?: any
}

export type AiRadioInfo = {
    type: string
    radio_id: number
    title: string
    sub_title: string
    tag: string
    cover: string
    subscribe: boolean
}

export interface CardItemData {
    id: number
    card_title: string
    card_sub_title: string
    card_type: number
    card_style: string | null
    day: string | null
    week: string | null
    card_segment_list: CardSegment[]
    is_customized: number
    age_group_id: string | null
}

interface CardSegment {
    id: number
    card_id: number
    duration_type: number
    duration_begin: number
    duration_end: number
    small_cover: string
    middle_cover: string
    large_cover: string
    vertical_cover: string
    horizontal_cover: string
    card_title: string
    card_sub_title: string
    is_one_key_play: number
    is_secondary_page: number
    city_code: string | null
    router_type: number
    people_package_id: string | null
    left_topic: string | null
    room_id: string | null
    router: string
    play_source: string
    output_content_type: string | null
    color_value: string | null
    content_type: number
    algorithm_type: string | null
    content_id: number
    content: string | null
    card_additional_pic_list: string | null
}

// 排行榜列表
export type TabContentRankGroupList = TabContentListItem<{
    group_type: number
    rank_list: RankGroupItemData[]
}>

export type RankGroupItemData = {
    rank_id: number
    rank_name: string
    cover_path: string
    content_type: number
    content_ids: null
    jump_type: string
    jump_value: number | string
    title: string
}

// 全景声列表
export type TabContentPanoramicList = TabContentListItem<{
    selected_tag_album_list: AlbumT[]
    tags: PanoramicModuleTag[]
}>

export type PanoramicModuleTag = {
    id: number //	tagId
    name: string //	tag名称
    color_top: string //	渐变顶部
    color_bottom: string //	渐变底部
}

export type TabContentTopPageList = TabContentListItem<{
    tab_list: TopPageItemData[]
    selected_tab_content: {}
}>

export type TopPageItemData = {
    name: string // tab标识
    display_name: string //	tab展示名称
    category_id: number //	分类id，部分tab可能不存在
    color_top: string // 渐变顶部
    color_bottom: string //渐变底部
}

export type TabContentChildCategoryList = TabContentListItem<{
    category_list: ChildCategoryItemData[]
}>
export type ChildCategoryItemData = {
    id: number //	分类ID
    category_name: string //	分类名称
    icon_url: string //	图标（可能为空）
    color_top: string
    color_bottom: string
}
// 分类列表
export type TabContentCategoryList = TabContentListItem<{
    category_id: number //	分类id
    tag_list: CategoryItemData[] // tag列表信息
}>
export type CategoryItemData = {
    name: string //	标签名称
    id_str: string //	标签内容
    kind: string //	标签分类固定值"kind"
    selected: boolean //	是否选中
    color_top: string //	渐变顶部
    color_bottom: string //	渐变底部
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

export type AnnouncerAlbumItemList = PageData<AlbumT>

export type SimilarAlbumItemList = SimilarAlbumItemData[]

export type SimilarAlbumItemData = {
    album: AlbumT
    rec_src: string
    rec_track: string
    rec_reason: string
    content_type: number
}

// 最近常听列表
export type TabContentRecentListenList = TabContentListItem<{
    item_list: RecentListenItemData[]
}>

export type RecentListenItemData = {
    tag_icon_url: string //	标签图标
    bottom_tag: string //	底部按钮文案
    item_type: number // 1-专辑，2-电台,电台6.0.10及以上版本生效
    album: AlbumT //专辑
    radio: RadioT //	广播
    recent_update_tag: string //	订阅专辑的更新提醒，展示条件：近 7 天有更新的专辑打上该标签
    recent_subscribe_tag: string //	最近订阅标签：最近 7 天内订阅
}

// 我的常听
export type TabContentMyRecentListenList = TabContentListItem<{
    items: MyRecentListenItemData[]
}>

export type MyRecentListenItemData = {
    album_id: number
    album_name?: string
    continuity: number
    cover: string
    tag: string
    title: string
    track_id: number
    play_source: string
    kind: string
    data: TabContentMyRecentListenList
}

// 定义 Radio 类型
interface RadioT {
    id: number // 电台ID
    kind: 'radio' // 类别，固定值 "radio"
    name: string // 电台名称
    intro: string // 电台简介
    area: string // 所处区域
    playing_program_id: number // 正在广播的节目id
    playing_program_name: string // 正在广播的节目名称
    support_bitrates: number[] // 支持的码率列表，如 [24, 64]
    play_count: number // 电台累计收听次数
    small_cover_url: string // 电台封面小图url地址
    large_cover_url: string // 电台封面大图url地址
    updated_at: number // 更新时间，Unix毫秒时间戳
    fm: string // 电台频点
    play_url: PlayUrl // 电台播放地址
}

// 定义 PlayUrl 类型
interface PlayUrl {
    aac24: string // 24码率aac格式播放地址
    aac64: string // 64码率aac格式播放地址
    ts24: string // 24码率ts格式播放地址
    ts64: string // 64码率ts格式播放地址
}

export type SceneCardList = SceneCardT

export interface SceneCardT {
    id: number
    name: string
    namespace: string
    scene: Scene
}

// 听单列表
export type TabContentListenList = TabContentListItem<SceneCardT>

// 内容
export interface Scene {
    id: number // 场景id
    ds_config_id?: number // 数据源配置id
    name?: string //	卡片名称
    data?: {
        body: SceneBodyItem[]
        has_more: boolean
    }
}

export interface SceneBodyItem {
    biz_type: string
    ref_id: number
    album: AlbumT | null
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

// 榜单列表
export type TabContentRankList = TabContentListItem<{
    rank_id: number //	榜单ID
    content_type: number //	内容类型 1-声音;2-专辑；3-主播
    album_list: AlbumT[] //专辑列表
    track_list: TrackT[] //声音列表
    announcer_list: Announcer[] //主播列表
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

// 已购列表
export type TabContentPurchaseList = TabContentListItem<{
    item_list: PurchaseItemData[]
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
    img: string
    album_id: number
    pay_type: number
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
    break_second: number
}

export type PurchaseItemData = {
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
    pay_type: number
    img?: string
    album_id?: number
}

export type AlbumDetailData = {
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
    subscribe_count: number
    track_count: number
    img: string
    pay_type: number
    is_subscribe: boolean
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
    img: string
    album_id: number
    pay_type: number
}

export type TrackT = {
    play_source: string | null
    id: number
    title: string
    album_id: number
    album_title: string
    intro: string | null
    image: {
        height: number
        width: number
        url: string
    }
    play_count: number
    duration: number
    is_authorized: boolean
    track_id: number
    img: string
}

export interface CoverImage {
    small: string | null
    middle: {
        height: number
        width: number
        url: string
    }
    large: {
        height: number
        width: number
        url: string
    }
}

export type Tag = {
    type: string
    height: number
    width: number
    url: string
}


export interface Announcer {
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
    avatar: string
}

export interface ExtraInfo {
    ximi_album: boolean
    training_camp_album: boolean
    free_album_with_paid_track: boolean
    panoramic_sound_album: string | null
    panoramic_sound_support_types: string | null
    master_class_album: string | null
    activity_free: string | null
    car_vip_free_listen: string | null
    car_vip_free_listen_expire_time: string | null
    subscribe_count: number
    comment_tag: CommentTag
}

export interface CommentTag {
    tag: string | null
    dark_background_image: string | null
    light_background_image: string | null
}
