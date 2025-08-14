import { Tag } from "./tabContent"

// 基础类型定义
export enum SearchTab {
    FEATURED = '精选',
    ALBUM = '专辑',
    TRACK = '声音',
    RADIO = '广播',
    ANCHOR = '主播'
}

// 基础搜索结果类型
export interface BaseSearchResult {
    id: number
    title: string
    playCount: string
    searchType: string
}

// 图片相关接口
export interface ImageObject {
    height: number
    width: number
    url: string
}

export interface CoverObject {
    small?: ImageObject
    middle: ImageObject
    large: ImageObject
}

export interface Images {
    url: string
}

// API 响应接口
export interface HotWordItem {
    search_word: string
}

export interface HotWordsResponse {
    code: string
    msg: string
    sub_code: string
    total: number
    page_no: number
    page_size: number
    pages: number
    items: HotWordItem[]
}

export interface SuggestWordItem {
    id: number
    keyword: string
    search_word: string
}

export interface SuggestWordsResponse {
    keywords: SuggestWordItem[]
    keyword_total_count: number
    search_word: SuggestWordItem[]
}

// 通用分页响应接口
export interface PaginatedResponse<T> {
    total: number
    page_no: number
    page_size: number
    pages: number
    items: T[]
}

// 搜索列表相关接口
export interface SearchListResponse {
    module_list: Array<{
        module_type: string
        data: Array<SearchTypeItem>
    }>
}

export interface SearchTypeItem {
    type: string
    title: string | null
    items: Array<UnifiedSearchItem>
}

// 统一搜索项接口
export interface UnifiedSearchItem {
    id: number
    title: string
    name?: string
    play_count: number
    playCount: string
    image?: Images
    kind?: string
    intro?: string | null
    tags?: string | null
    created_at?: number
    imageUrl?: string
    updated_at?: number
    subscript_configs?: Tag[] | null
    pay_type: number
    album_id: number
}

export interface UnifiedSearchResponse extends PaginatedResponse<UnifiedSearchItem> { }

// 专辑相关接口
export interface AlbumV2 extends UnifiedSearchItem {
    tracks_natural_ordered?: boolean
    category_id?: number
    short_intro?: string
    is_finished?: number
    is_records_desc?: boolean
    cover?: CoverObject
    description?: string | null
    last_updated_track_id?: number
    list_items_relationship?: number
    is_sample?: boolean
    price_infos?: any | null
    price_type_id?: number
    quality_score?: number
    img: string
}

// 声音相关接口
export interface TrackV2 extends UnifiedSearchItem {
    order_num?: number
    duration?: number
    source?: number
    can_download?: boolean
    uid?: number
    album_id?: number
    vip_first_status?: number
    announcer?: AnnouncerInfo | null
    album?: AlbumInfo | null
    is_paid?: boolean
    is_authorized?: boolean
    is_free?: boolean
    is_vip_free?: boolean
    is_vip_only?: boolean
    play_info?: PlayInfo | null
    played_secs?: number
    play_source?: string
    album_img?: string
}

// 广播相关接口
export interface Radio extends UnifiedSearchItem {
    area?: string | null
    playing_program_id?: number
    playing_program_name?: string
    support_bitrates?: any | null
    small_cover_url?: string
    large_cover_url?: string
    fm?: any | null
    play_url?: {
        aac24: string
        aac64: string
        ts24: string
        ts64: string
    }
}

// 直播相关接口
export interface LiveModel extends UnifiedSearchItem {
    type?: number
    status?: number
    room_id?: number
    chat_id?: number
    cover_small?: string
    cover_middle?: string
    cover_large?: string
    category_name?: string
    nickname?: string
    avatar?: string
    mode?: LiveModeModel
    start_at?: number
    end_at?: number
    actual_start_at?: number
    actual_stop_at?: number
}

// 主播相关接口
export interface AlbumAnchorModuleItem extends UnifiedSearchItem {
    uid: number
    nickname: string
    person_describe: string
    anchor_grade: number
    tracks_counts: number
    followers_counts: number
    small_pic?: string
    smallPic?: string
}

export interface AnnouncerInfo {
    id: number
    nickname: string
    avatar_url: string
    is_verified: boolean
    url: string | null
    popularity: number
    tags: string[] | null
    verify_type: number
    ptitle: string
}

export interface AlbumInfo {
    id: number
    kind: string
    title: string
    intro: string
    tracks_natural_ordered: boolean
    category_id: number
    tags: string
    short_intro: string
    updated_at: number
    created_at: number
    play_count: number
    is_finished: number
    can_download: boolean
    is_records_desc: boolean
    is_paid: boolean
    cover: CoverObject
    description: string | null
    uid: number
    last_updated_track_id: number
    list_items_relationship: number
    vip_first_status: number
}

export interface PlayInfo {
    play_32: { url: string | null; size: number }
    play_64: { url: string | null; size: number }
    play_24_aac: { url: string | null; size: number } | null
    play_64_aac: { url: string | null; size: number } | null
    play_128_aac: { url: string | null; size: number } | null
    play_24_m4a: { url: string | null; size: number } | null
    play_64_m4a: { url: string | null; size: number } | null
    play_amr: { url: string | null; size: number } | null
    download_url: { url: string | null; size: number }
}

// FlatList 相关接口
export interface SectionHeader {
    type: 'header'
    title: string
}

export interface BestMatchItemType extends BaseSearchResult {
    type: 'bestMatch'
    imageUrl: string
    intro: string | null
    play_count: number
    playCount: string
    album_id?: number
    play_source?: string
    subscript_configs?: Tag[] | null
    img: string
    pay_type: number
}

export interface CommonItem extends BaseSearchResult {
    type: 'Common'
    imageUrl?: string
    intro: string | null
    play_count: number
    album_id?: number
    play_source?: string
    isUser?: boolean
    subscript_configs?: Tag[] | null | undefined
    img: string
    pay_type: number
}

export type FlatListItem = SectionHeader | BestMatchItemType | CommonItem

// 直播模式类型
export interface LiveModeModel {
    /** 直播模式类型 */
    mode_type: number;
    /** 直播模式名称 */
    mode_name: string;
    /** 主色 */
    first_color: string;
    /** 次色 */
    second_color: string;
}
