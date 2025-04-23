import {AlbumT, Announcer, SubscribeItemData, TrackT} from "./tabContent";
import {PageData} from "./cardContent";

export type Ranks = {
    rank_id: number;
    rank_name: string;
    cover_path: string;
    content_type: number;
    content_ids?: any;
}

export type RankInfo = {
    group_type: number;
    group_name: string;
    ranks: Ranks[];
}

export type RanksGroup = Array<RankInfo>

export type RankItemInfo = {
    rank_id: number;
    name: string;
    aggregate_list_type_name: string;
    category_name?: any;
    cover_path: string;
    content_type: number;
    total_count: number;
    album_list: AlbumT[];
    track_list: TrackT[];
    announcer_list: Announcer[];
}

export type RankBatch = PageData<RankItemInfo>

export type RankDetailItem = SubscribeItemData

export type RankDetailList = PageData<RankDetailItem>
