import { ImageSourcePropType } from 'react-native'
import { ThemeImages } from './'

// 直接导入图片资源
const icon_yigou = require('../images/icon_yigou.png')
const icon_settings = require('../images/icon_settings.png')
const default_album_cover = require('../images/default_album_cover_light.webp')

// 个人中心Tab相关图片
const my_tabheader_foreground_1 = require('../images/my_tabheader_foreground_1.webp')
const my_tabheader_foreground_2 = require('../images/my_tabheader_foreground_2.webp')
const my_tabheader_foreground_3 = require('../images/my_tabheader_foreground_3.webp')
const my_tabheader_vip = require('../images/my_tabheader_vip.webp')
const my_tabheader_child_vip = require('../images/my_tabheader_child_vip.webp')
const my_tabheader_svip = require('../images/my_tabheader_svip.webp')

const light: ThemeImages = {
  icon_yigou,
  icon_settings,
  default_album_cover,
  my_tabheader_foreground_1,
  my_tabheader_foreground_2,
  my_tabheader_foreground_3,
  my_tabheader_vip,
  my_tabheader_child_vip,
  my_tabheader_svip,
}

export default light 