/**
 * 媒体类型常量定义
 */
export const MediaTypes = {
  // 基础媒体类型
  TYPE_ALBUM: 'vnd.android.cursor.item/album',
  TYPE_TRACK: 'vnd.android.cursor.item/audio',
  TYPE_RADIO: 'vnd.android.cursor.item/radio',
  TYPE_USERS: 'vnd.android.cursor.item/artist',
  TYPE_AI: 'com.ximalaya.ting.android.car/ai',

  // 喜马拉雅特有类型
  TYPE_LIVE: 'com.ximalaya.ting.android.car/live',
  TYPE_SCHEDULE: 'com.ximalaya.ting.android.car/schedule',
  TYPE_PROGRAM: 'com.ximalaya.ting.android.car/program',
  TYPE_CARD: 'com.ximalaya.ting.android.car/card',
  TYPE_CATEGORY: 'com.ximalaya.ting.android.car/category',
  TYPE_RADIO_CATEGORY: 'com.ximalaya.ting.android.car/radio-category',
  TYPE_RANK: 'com.ximalaya.ting.android.car/rank',
  TYPE_PERSONAL_RADIO: 'com.ximalaya.ting.android.car/personal-radio',
  TYPE_PREMIUM_TAB: 'com.ximalaya.ting.android.car/personal-premium-tab',
  TYPE_HOT_IP: 'com.ximalaya.ting.android.car/hot-ip',
  TYPE_TRACKS_LIST: 'com.ximalaya.ting.android.car/tracks-list',

  // 少儿相关类型
  TYPE_KID_ALBUM: 'com.ximalaya.ting.android.car/kid_album',
  TYPE_KID_CATEGORY: 'com.ximalaya.ting.android.car/kid_category',
  TYPE_KID_RANK: 'com.ximalaya.ting.android.car/kid_rank',
  TYPE_KID_TRACK: 'com.ximalaya.ting.android.car/kid_track',
} as const;

// 导出类型定义
export type MediaType = typeof MediaTypes[keyof typeof MediaTypes];

// 导出默认值
export default MediaTypes; 