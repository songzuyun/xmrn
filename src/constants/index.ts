import { CustomModuleType } from './../types/moduleType'
import { Dimensions } from 'react-native'
import { xmCarUIEle, xmCarUIVSpace } from '../utils/bigScreen'

export const ScreenWidth = Dimensions.get('screen').width

// TabHeader相关常量
export const TAB_HEADER_HEIGHT = xmCarUIEle(240) // TabHeader组件高度
export const TAB_HEADER_MARGIN_BOTTOM = xmCarUIVSpace(60) // TabHeader下边距

export const TabBatPaddingL = 126
export const TabBatPaddingR = 30
export const SearchEntryWidth = 33
export const SearchEntryMarginL = 30
export const SearchEntryMarginR = 61
export const TabBarWidth =
  ScreenWidth -
  xmCarUIEle(
    SearchEntryWidth +
      SearchEntryMarginL +
      SearchEntryMarginR,
  )

export const LIST_MAX_LENGTH = 5
export const BANNER_MAX_LENGTH = 3
export const ALL_CATEGORY_LIST_LENGTH_ONE_LINE = 5
export const LIST_LENGTH = 20

// 推荐tab模块数据
export const RECOMMEND_TAB_DATA = {
  id: 562,
  tab_type: 1,
  tab_name: '推荐',
  tab_icon:
    'http://imagev2.xmcdn.com/storages/361d-audiofreehighqps/46/9E/GKwRIJEI4xl6AABl7QJe4Mox.png',
  tab_icon_small: null,
  corner_mark_url: null,
}

export const MY_TAB_DATA = {
  id: 561,
  tab_type: 0,
  tab_name: '我的',
  tab_icon:
    'http://imagev2.xmcdn.com/storages/361d-audiofreehighqps/46/9E/GKwRIJEI4xl6AABl7QJe4Mox.png',
  tab_icon_small: null,
  corner_mark_url: null,
}

// 我的tab头部模块数据
export const MY_TAB_HEADER_DATA = {
  id: Number(CustomModuleType.MODULE_TYPE_MY_TAB_HEADER),
  module_type: CustomModuleType.MODULE_TYPE_MY_TAB_HEADER,
  title: '',
  module_icon: '',
  module_data: [],
}

// 我的tab用户信息模块数据
export const MY_TAB_USER_DATA = {
  id: Number(CustomModuleType.MODULE_TYPE_MY_TAB_USER_DATA),
  module_type: CustomModuleType.MODULE_TYPE_MY_TAB_USER_DATA,
  title: '',
  module_icon: '',
  module_data: [],
}

// 我的tab控制区域模块数据
export const MY_TAB_CONTROL_DATA = {
  id: Number(CustomModuleType.MODULE_TYPE_MY_TAB_CONTROL_DATA),
  module_type: CustomModuleType.MODULE_TYPE_MY_TAB_CONTROL_DATA,
  title: '',
  module_icon: '',
  module_data: [],
}

// 我的tab订阅和历史组合模块数据
export const SUBSCRIBE_AND_HISTORY_DATA = {
  id: Number(CustomModuleType.MODULE_TYPE_SUBSCRIBE_AND_HISTORY),
  module_type: CustomModuleType.MODULE_TYPE_SUBSCRIBE_AND_HISTORY,
  title: '',
  module_icon: '',
  module_data: {
    subscribe: { title: '我的订阅', item_list: [] },
    history: { title: '历史播放', item_list: [] }
  },
}

export const ListFooterInViewPortGroupName = 'AlbumListFooter'
