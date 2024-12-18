import isObject from 'lodash/isObject'
import { EnvName } from '../types/common'

const API_TEST = 'm.test.ximalaya.com/'
const API_UAT = 'm.uat.ximalaya.com/'
const API_PRODUCT = 'm.ximalaya.com/'

const API_TEST_M = 'mobile.test.ximalaya.com/'
const API_UAT_M = 'mobile.uat.ximalaya.com/'
const API_PRODUCT_M = 'mobile.ximalaya.com/'

const API_TEST_AD = `dubbing.test.ximalaya.com/`
const API_UAT_AD = `dubbing.uat.ximalaya.com/`
const API_PRODUCT_AD = `dubbing.ximalaya.com/`

const API_PRODUCT_HYBRID = 'hybrid.ximalaya.com/'
const API_UAT_HYBRID = 'hybrid.uat.ximalaya.com/'
const API_TEST_HYBRID = 'hybrid.test.ximalaya.com/'

const API_OPEN_API_PRODUCT = 'api.ximalaya.com/'
const API_OPEN_API_TEST = 'api.test.ximalaya.com/'
const API_OPEN_API_UAT = 'api.uat.ximalaya.com/'

const API_WWW_PRODUCT = 'pc.ximalaya.com/'
const API_WWW_TEST = 'test.ximalaya.com/'
const API_WWW_UAT = 'uat.ximalaya.com/'

const API_MC_PRODUCT = 'joinchitchat.com/'
const API_MC_TEST = 'test.joinchitchat.com/'
const API_MC_UAT = 'uat.joinchitchat.com/'

const API_LIVE_PRODUCT = 'live.ximalaya.com/'
const API_LIVE_TEST = 'live.test.ximalaya.com/'
const API_LIVE_UAT = 'live.uat.ximalaya.com/'

export const API_HYBRID = {
  [EnvName.prod]: API_PRODUCT_HYBRID,
  [EnvName.test]: API_TEST_HYBRID,
  [EnvName.uat]: API_UAT_HYBRID,
}

export const API_DEFAULT = {
  [EnvName.prod]: API_PRODUCT,
  [EnvName.test]: API_TEST,
  [EnvName.uat]: API_UAT,
}

export const API_MOBILE = {
  [EnvName.prod]: API_PRODUCT_M,
  [EnvName.test]: API_TEST_M,
  [EnvName.uat]: API_UAT_M,
}

export const API_AD = {
  [EnvName.prod]: API_PRODUCT_AD,
  [EnvName.test]: API_TEST_AD,
  [EnvName.uat]: API_UAT_AD,
}

export const API_OPEN_API = {
  [EnvName.prod]: API_OPEN_API_PRODUCT,
  [EnvName.test]: API_OPEN_API_TEST,
  [EnvName.uat]: API_OPEN_API_UAT,
}

export const API_WWW = {
  [EnvName.prod]: API_WWW_PRODUCT,
  [EnvName.test]: API_WWW_TEST,
  [EnvName.uat]: API_WWW_UAT,
}

export const API_MC = {
  [EnvName.prod]: API_MC_PRODUCT,
  [EnvName.test]: API_MC_TEST,
  [EnvName.uat]: API_MC_UAT,
}

export const API_LIVE = {
  [EnvName.prod]: API_LIVE_PRODUCT,
  [EnvName.test]: API_LIVE_TEST,
  [EnvName.uat]: API_LIVE_UAT,
}

export const Api = {
  recommend: (trackId: number, offset: number) =>
    `mobile-playpage/playpage/recommendInfoFeed/${trackId}/${Date.now()}?offset=${offset}`,
  playpageTabsV2: (trackId: number) =>
    `mobile-playpage/playpage/tabs/v2/${trackId}/${Date.now()}`,
  playpageView: (trackId: number, params?: {}) =>
    `mobile-playpage/view/${trackId}/${Date.now()}${
      params && '?' + queryStr(params)
    }`,
  favoriteTrack: `favourite-business/favorite/track`,
  trackCollectAdd: () =>
    `general-relation-service/track/collect/add/${Date.now()}`,
  trackCollectDelete: () =>
    `general-relation-service/track/collect/delete/${Date.now()}`,
  trackCommentsWonderful: (params: {}) =>
    `comment-mobile/v1/track/comments/wonderful/${Date.now()}?${queryStr(
      params,
    )}`,
  albumCollectAdd: `subscribe/album/subscribe/create`,
  albumCollectDelete: `subscribe/album/subscribe/delete`,
  anchorToggleFollow: 'mobile/follow',
  playpageRecommendTag: (trackId: number) =>
    `mobile-playpage/playpage/recommendTag/${trackId}/${Date.now()}`,
  recommendResourceTab: (trackId: number, podcastVersion?: number) =>
    `mobile-playpage/playpage/recommend/resource/allocation/${trackId}/${Date.now()}?podcastVersion=${podcastVersion}`,
  recommendContent: () =>
    `mobile-playpage/playpage/recommendContent/${Date.now()}`,
  recommendContentV2: () =>
    `mobile-playpage/playpage/recommendContentV2/${Date.now()}`,
  listenlist: () => `mobile/listenlist/playlist/all/${Date.now()}`,
  listenlistDetail: () => `mobile/listenlist/detail/${Date.now()}`,
  topicList: () => `discovery-category/v5/category/recommend/ts-${Date.now()}`,
  topicDetail: (topicId: number) =>
    `discovery-category/channel/queryPageTopInfo/ts-${Date.now()}?metadataValueId=${topicId}`,
  listenlistCollect: () => `mobile/listenlist/collect/add/${Date.now()}`,
  scheduleMCRoom: () =>
    `chitchat-mobile-web/api/v1/schedule/sdk/subscribeOrUnSubscribe`,
  reverseLiveRoom: () => 'lamia/v1/live/book',
  ebookChapter: 'qiji-mobile/xima/relative/chapter',
}

/**
 * 拼接对象为请求字符串
 * @param {Object} params - 待拼接的对象
 * @returns {string} - 拼接成的请求字符串
 */
export function queryStr(params: { [x: string]: any }) {
  const ps: string[] = []
  Object.keys(params).forEach((key) => {
    var value = params[key]
    // 如果值为undefined我们将其置空
    if (typeof value === 'undefined') {
      value = ''
    } else if (isObject(value)) {
      value = JSON.stringify(value)
    }
    // 对于需要编码的文本（比如说中文）我们要进行编码
    ps.push([key, encodeURIComponent(value)].join('='))
  })
  const str = ps.join('&')
  return str
}
