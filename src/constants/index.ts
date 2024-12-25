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
export const ALL_CATEGORY_LIST_LENGTH_ONE_LINE = 5

// 我的tab头部模块数据
export const MY_TAB_HEADER_DATA = {
  id: Number(CustomModuleType.MODULE_TYPE_MY_TAB_HEADER),
  module_type: CustomModuleType.MODULE_TYPE_MY_TAB_HEADER,
  title: '',
  module_icon: '',
  module_data: [],
}
