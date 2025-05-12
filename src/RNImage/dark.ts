import { ImageSourcePropType } from 'react-native'
import { ThemeImages } from './'

// 直接导入图片资源
const icon_yigou = require('../images/icon_yigou_dark.png')
const icon_settings = require('../images/icon_settings_dark.png')
const default_album_cover = require('../images/default_album_cover_dark.webp')

// 搜索相关图片
const icon_back = require('../images/icon_back_dark.webp')
const icon_search = require('../images/icon_search.webp')  // 使用亮色图标
const icon_close_circle_small = require('../images/icon_close_circle_small.webp')  // 使用亮色图标
const icon_play_small = require('../images/icon_play_small.webp')  // 使用亮色图标
const icon_fans = require('../images/icon_fans_dark.webp')
const icon_delete = require('../images/icon_delete_dark.webp')
const default_none_content = require('../images/default_none_content_dark.webp')
const default_none_wifi = require('../images/default_none_wifi_dark.webp')
const icon_player = require('../images/icon_player.webp')  // 使用 play_small 图标替代
const ic_aichannel_create = require('./dark/ic_aichannel_create.webp')

const dark: ThemeImages = {
  icon_yigou,
  icon_settings,
  default_album_cover,
  icon_back,
  icon_search,
  icon_close_circle_small,
  icon_play_small,
  icon_fans,
  icon_delete,
  default_none_content,
  default_none_wifi,
  icon_player,
  ic_aichannel_create,
}

export default dark 