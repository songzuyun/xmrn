import {PageData} from "./cardContent";
import {AlbumT} from "./tabContent";

export interface SortList {
    name: string;
    value: string;
}

export interface TagList {
    name: string;
    id_str?: any;
    kind: string;
    selected: boolean;
    color_top: string;
    color_bottom: string;
}

export interface Announcer {
    id: number;
    nickname: string;
    avatar_url?: string;
    is_verified: boolean;
    url?: any;
    popularity: number;
    tags?: any;
    verify_type: number;
    ptitle: string;
    follower_count: number;
    verified: boolean;
}

export interface Small {
    height: number;
    width: number;
    url: string;
}

export interface Middle {
    height: number;
    width: number;
    url: string;
}

export interface Large {
    height: number;
    width: number;
    url: string;
}

export interface Cover {
    small: Small;
    middle: Middle;
    large: Large;
}

export interface ExtraInfo {
    ximi_album: boolean;
    training_camp_album: boolean;
    free_album_with_paid_track: boolean;
    panoramic_sound_album?: any;
    panoramic_sound_support_types?: any;
    master_class_album?: any;
    activity_free?: any;
    car_vip_free_listen?: any;
    car_vip_free_listen_expire_time?: any;
    subscribe_count?: any;
    comment_tag?: any;
}

export interface SelectedCategoryContentList {
    play_source?: any;
    id: number;
    title: string;
    announcer: Announcer;
    category_id: number;
    tags: string;
    intro: string;
    custom_title: string;
    updated_at: number;
    created_at: number;
    play_count: number;
    include_track_count: number;
    is_finished: number;
    is_records_desc: boolean;
    is_paid: boolean;
    cover: Cover;
    description?: any;
    last_updated_track_id: number;
    is_subscribed: boolean;
    vip_first_status: number;
    authorized_type_id?: any;
    left_time: number;
    is_sample: boolean;
    is_vip_free: boolean;
    is_vip_only: boolean;
    price_infos?: any;
    is_authorized: boolean;
    is_child_vip_only: boolean;
    is_child_vip_free: boolean;
    is_master_class_vip_only: boolean;
    is_master_class_vip_free: boolean;
    subscript_configs?: any;
    extra_info: ExtraInfo;
}

export interface categoryDetails {
    category_id: number;
    sort_list: SortList[];
    tag_list: TagList[];
    selected_category_content_list?: SelectedCategoryContentList[];
}

export type CategoryAlbumList = PageData<AlbumT>
