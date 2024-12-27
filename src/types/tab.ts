export type TabItem = {
  id: number
  tab_type: TabType
  tab_name: string
}

export enum TabType {
  Recommend = 1, // 推荐tab
  Common = 2, // 常规tab
  Radio = 3, // 广播
  AllCategory = 5, // 所有分类
  Mine = 0, // 我的tab
}
