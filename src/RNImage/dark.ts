import { ImageSourcePropType } from 'react-native'
import { ThemeImages } from './'

// 直接导入图片资源
const icon_yigou = require('../images/icon_yigou_dark.png')
const icon_settings = require('../images/icon_settings_dark.png')
const default_album_cover = require('../images/default_album_cover_dark.webp')

//公共图片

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
// AI频道
const ic_aichannel_create = require('./dark/ic_aichannel_create.webp')
const bg_aichannel_player_header = require('./dark/bg_aichannel_player_header.png')
const bg_aichannel_banner_item = require('./dark/bg_aichannel_banner_item.png')
const ic_aichannel_follow = require('./light/ic_aichannel_follow.webp')
const ic_aichannel_followed = require('./light/ic_aichannel_followed.webp')
const ic_aichannel_play = require('./dark/ic_aichannel_play.webp')
const ic_aichannel_pause = require('./dark/ic_aichannel_pause.webp')
const ic_aichannel_previous = require('./dark/ic_aichannel_previous.webp')
const ic_aichannel_next = require('./dark/ic_aichannel_next.webp')
const ic_aichannel_player_back = require('./dark/ic_aichannel_player_back.webp')
const ic_aichannel_player_channel_list = require('./dark/ic_aichannel_player_channel_list.webp')
const ic_aichannel_player_list = require('./dark/ic_aichannel_palyer_list.webp')
const ic_aichannel_card_more = require('./light/ic_aichannel_card_more.webp')
const ic_aichannel_partlist_dialog_close = require('./dark/ic_aichannel_partlist_dialog_close.webp')
const ic_aichannel_item_playing = require('./light/ic_aichannel_item_playing.webp')
const ic_aichannel_item_create = require('./dark/ic_aichannel_item_create.webp')
const ic_speed_plus = require('./dark/speed_dialog_plus.webp')
const ic_speed_minus = require('./dark/speed_dialog_minus.webp')
// agnt弹窗相关
const ic_rightArrow=require('./dark/icon_rightArrow_night.png')
const ic_clock=require('./dark/icon_clock_night.png')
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
  bg_aichannel_player_header,
  bg_aichannel_banner_item,
  ic_aichannel_follow,
  ic_aichannel_followed,
  ic_aichannel_play,
  ic_aichannel_pause,
  ic_aichannel_previous,
  ic_aichannel_next,
  ic_aichannel_player_back,
  ic_aichannel_player_channel_list,
  ic_aichannel_player_list,
  ic_aichannel_card_more,
  ic_aichannel_partlist_dialog_close,
  ic_aichannel_item_playing,
  ic_aichannel_item_create,
  ic_speed_plus,
  ic_speed_minus,
  ic_rightArrow,
  ic_clock
}

export default dark 