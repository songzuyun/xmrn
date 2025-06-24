import { PageData } from "./cardContent"

export interface RadioDetails {
    id: number
    category_name: string
    cover: string
}

export interface RadioDataItem {
    id: number
    kind: string
    name: string
    intro: string | null
    area: string
    playing_program_id: number
    playing_program_name: string
    support_bitrates: any | null
    play_count: number
    small_cover_url: string
    large_cover_url: string
    updated_at: number
    fm: string
    online_status: boolean
    subscribed: boolean
    category_id: number
    category_name: string | null
    play_url: {
        aac24: string
        aac64: string
        ts24: string
        ts64: string
    }
}

export type RadioCategoryList = PageData<RadioDetails>
export type RadioItemList = PageData<RadioDataItem>