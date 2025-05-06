import { ImageSourcePropType } from 'react-native'
import { ThemeImages } from './'

// 直接导入图片资源
const icon_yigou = require('../images/icon_yigou_dark.png')
const icon_settings = require('../images/icon_settings_dark.png')
const default_album_cover = require('../images/default_album_cover_dark.webp')
// 如果有其他需要根据主题切换的图片，可以在此处导入

const dark: ThemeImages = {
  icon_yigou,
  icon_settings,
  default_album_cover,
  // 添加其他图片
}

export default dark 