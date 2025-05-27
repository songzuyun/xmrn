import { ImageSourcePropType } from 'react-native'

// 主题图片对象接口
export interface ThemeImages {
  icon_yigou: ImageSourcePropType
  icon_settings: ImageSourcePropType
  default_album_cover: ImageSourcePropType
  common_icon?: ImageSourcePropType // 不需要日夜间区分的共用图片，可选属性
  // 个人中心Tab相关图片（只在日间模式使用，可选属性）
  my_tabheader_foreground_1?: ImageSourcePropType
  my_tabheader_foreground_2?: ImageSourcePropType
  my_tabheader_foreground_3?: ImageSourcePropType
  my_tabheader_vip?: ImageSourcePropType
  my_tabheader_child_vip?: ImageSourcePropType
  my_tabheader_svip?: ImageSourcePropType
  // 可以添加更多图片

  // 搜索相关图片
  icon_back: ImageSourcePropType;
  icon_search: ImageSourcePropType;
  icon_close_circle_small: ImageSourcePropType;
  icon_play_small: ImageSourcePropType;
  icon_fans: ImageSourcePropType;
  icon_delete: ImageSourcePropType;
  default_none_content: ImageSourcePropType;
  default_none_wifi: ImageSourcePropType;
  icon_player: ImageSourcePropType;

  // AI频道相关图片
  ic_aichannel_create: ImageSourcePropType;
  bg_aichannel_player_header: ImageSourcePropType;
  bg_aichannel_banner_item: ImageSourcePropType;
  ic_aichannel_follow: ImageSourcePropType;
  ic_aichannel_followed: ImageSourcePropType;
  ic_aichannel_play: ImageSourcePropType;
  ic_aichannel_pause: ImageSourcePropType;
  ic_aichannel_previous: ImageSourcePropType;
  ic_aichannel_next: ImageSourcePropType;
  ic_aichannel_player_back: ImageSourcePropType;
  ic_aichannel_player_channel_list: ImageSourcePropType;
  ic_aichannel_player_list: ImageSourcePropType;
  ic_aichannel_card_more: ImageSourcePropType;
  ic_aichannel_partlist_dialog_close: ImageSourcePropType;
  ic_aichannel_item_playing: ImageSourcePropType;
  ic_aichannel_item_create: ImageSourcePropType;

  ic_speed_plus: ImageSourcePropType;
  ic_speed_minus: ImageSourcePropType;
  // agent弹窗相关图片
  ic_rightArrow: ImageSourcePropType
  ic_clock: ImageSourcePropType
}

// 导出主题
import light from './light'
import dark from './dark'

export {
  light,
  dark
} 