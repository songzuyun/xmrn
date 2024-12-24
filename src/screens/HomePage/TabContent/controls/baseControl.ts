import { TabContentListItem } from '../../../../types/tabContent'

export enum TabType {
  CommonTab,
  MyTab,
}

export type BaseControlOptions = {
  tabType: TabType
}
export class BaseControl {
  tabType: TabType
  constructor(options: BaseControlOptions) {
    this.tabType = options.tabType
  }

  initData: () => Promise<TabContentListItem<any>[]> = async () => {
    return []
  }
}
