import { TabType } from '../../../../types/tab'
import { TabContentListItem } from '../../../../types/tabContent'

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
