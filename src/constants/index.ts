import { CustomModuleType } from './../types/moduleType'
import { Dimensions } from 'react-native'
import { xmUIEle } from '../utils/bigScreen'

export const ScreenWidth = Dimensions.get('screen').width

export const MediaSelectorWidth = 184
export const MediaSelectorMarginL = 52
export const TabBatPaddingL = 126
export const TabBatPaddingR = 30
export const SearchEntryWidth = 33
export const SearchEntryMarginL = 30
export const SearchEntryMarginR = 61
export const TabBarWidth =
  ScreenWidth -
  xmUIEle(
    MediaSelectorMarginL +
      MediaSelectorWidth +
      SearchEntryWidth +
      SearchEntryMarginL +
      SearchEntryMarginR,
  )

export const LIST_MAX_LENGTH = 8
export const BANNER_MAX_LENGTH = 3
export const ALL_CATEGORY_LIST_LENGTH_ONE_LINE = 5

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

export const ListFooterInViewPortGroupName = 'AlbumListFooter'
