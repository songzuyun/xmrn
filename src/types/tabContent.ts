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
