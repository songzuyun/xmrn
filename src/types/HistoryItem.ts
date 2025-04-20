import {AlbumT, TrackT} from "./tabContent";
import {PageData} from "./cardContent";

export type HistoryItem = {
    uid: number;
    content_type: number;
    device_type: number;
    category_id: number;
    album: AlbumT;
    track: TrackT;
    radio?: any;
    program?: any;
    played_secs: number;
    started_at: number;
    ended_at: number;
}

export type PlayHistoryItem = PageData<HistoryItem>
