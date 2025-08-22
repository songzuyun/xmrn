import { click, event, pageView, pageExit } from '@xmly/xmlog-rn'
import NativeTrace from "../specs/NativeTrace";

export default {
  // 推荐页-活动弹框展示
  activityExpo: (data: { activityName: string, url: string, jumpType: string }) => {
    NativeTrace.pageView({
      metaId: 63218,
      currPage: 'commendPage',
      props: {
        activityName: data.activityName, url: data.url, jumpType: data.jumpType
      }
    })
  },
  // 推荐页-活动弹框点击
  activityConfirmClick: (data: { activityName: string, url: string, jumpType: string }) => {
    NativeTrace.event({
      metaId: 69334,
      serviceId: 'dialogClick',
      props: {
        activityName: data.activityName, url: data.url, jumpType: data.jumpType, buttonName: '点击'
      }
    })
  },
  // 推荐页-活动弹框取消
  activityCancelClick: (data: { activityName: string, url: string, jumpType: string }) => {
    NativeTrace.event({
      metaId: 69334,
      serviceId: 'dialogClick',
      props: {
        activityName: data.activityName, url: data.url, jumpType: data.jumpType, buttonName: '取消'
      }
    })
  },

  // 我的页	页面展示
  myPageViewExpo: () => {
    NativeTrace.pageView({
      metaId: 69364,
      currPage: 'myPage',
    })
  },
  // 我的页	页面离开
  myPageViewExit: () => {
    NativeTrace.pageExist({
      metaId: 69365,
      currPage: 'myPage',
    })
  },
  // 我的页	组件曝光
  myPageExpo: () => {
    NativeTrace.event({
      metaId: 69367,
      serviceId: 'slipPage',
    })
  },
  // 我的页	点击购买vip
  myPageVipClick: (data: { buttonName: string }) => {
    NativeTrace.click({
      metaId: 69366,
      currModule: 'myPage',
      props: {
        buttonName: data.buttonName
      }
    })
  },
  // 我的页	点击播放历史
  myPageHistoryAllClick: () => {
    NativeTrace.click({
      metaId: 69366,
      currModule: 'myPage',
      props: {
        buttonName: '播放历史'
      }
    })
  },
  // 我的页	点击我的订阅
  myPageSubscriptionAllClick: () => {
    NativeTrace.click({
      metaId: 69366,
      currModule: 'myPage',
      props: {
        buttonName: '我的订阅'
      }
    })
  },
  // 我的页	点击播放历史记录
  myPageHistoryItemClick: (data: { trackName: string, trackId: string }) => {
    NativeTrace.click({
      metaId: 69366,
      currModule: 'myPage',
      props: {
        trackName: data.trackName,
        trackId: data.trackId
      }
    })
  },
  // 我的页	点击我的订阅记录
  myPageSubscriptionItemClick: (data: { albumName: string, albumId: string }) => {
    NativeTrace.click({
      metaId: 69366,
      currModule: 'myPage',
      props: {
        albumName: data.albumName,
        albumId: data.albumId
      }
    })
  },
  // 我的页	点击设置
  myPageSettingsClick: () => {
    NativeTrace.click({
      metaId: 69366,
      currModule: 'myPage',
      props: {
        buttonName: '设置',
      }
    })
  },
  // 我的页	点击已购
  myPagePurchasedClick: () => {
    NativeTrace.click({
      metaId: 69366,
      currModule: 'myPage',
      props: {
        buttonName: '已购',
      }
    })
  },
  // 推荐页	页面展示
  recommendPageViewExpo: () => {
    NativeTrace.pageView({
      metaId: 43774,
      currPage: 'commendPage',
    })
  },
  // 推荐页	页面离开
  recommendPageViewExit: () => {
    NativeTrace.pageExist({
      metaId: 43775,
      currPage: 'commendPage',
    })
  },
  // 推荐页	卡片模块曝光
  recommendPageCardExpo: (data: { cardId: string, cardName: string }) => {
    NativeTrace.event({
      metaId: 69357,
      serviceId: 'slipPage',
      props: {
        cardId: data.cardId,
        cardName: data.cardName,
      }
    })
  },
  // 推荐页	点击卡片模块（查看更多）
  recommendPageCardClick: (data: { cardId: string, cardName: string }) => {
    NativeTrace.click({
      metaId: 69358,
      currModule: 'commendPage',
      props: {
        cardId: data.cardId,
        cardName: data.cardName,
      }
    })
  },
  // 推荐页	子卡片曝光
  recommendPageItemExpo: (data: { cardId: string, cardName: string, albumName?: string, albumId?: string, trackName?: string, trackId?: string, contentId?: string, contentName?: string, activityName?: string, url?: string, jumpType?: string, }) => {
    NativeTrace.event({
      metaId: 69357,
      serviceId: 'slipPage',
      props: Object.assign(
        {
          cardId: data.cardId,
          cardName: data.cardName,
        },
        data.albumName && {
          albumName: data.albumName
        },
        data.albumId && {
          albumId: data.albumId
        },
        data.trackName && {
          trackName: data.trackName
        },
        data.trackId && {
          trackId: data.trackId
        },
        data.contentName && {
          contentName: data.contentName
        },
        data.contentId && {
          contentId: data.contentId
        },
        data.activityName && {
          activityName: data.activityName
        },
        data.url && {
          url: data.url
        },
        data.jumpType && {
          jumpType: data.jumpType
        },
      )
    })
  },
  // 推荐页	点击子卡片
  recommendPageItemClick: (data: { cardId: string, cardName: string, albumName?: string, albumId?: string, trackName?: string, trackId?: string, contentId?: string, contentName?: string, activityName?: string, url?: string, jumpType?: string, }) => {
    NativeTrace.click({
      metaId: 69358,
      currModule: 'commendPage',
      props: Object.assign(
        {
          cardId: data.cardId,
          cardName: data.cardName,
        },
        data.albumName && {
          albumName: data.albumName
        },
        data.albumId && {
          albumId: data.albumId
        },
        data.trackName && {
          trackName: data.trackName
        },
        data.trackId && {
          trackId: data.trackId
        },
        data.contentName && {
          contentName: data.contentName
        },
        data.contentId && {
          contentId: data.contentId
        },
        data.activityName && {
          activityName: data.activityName
        },
        data.url && {
          url: data.url
        },
        data.jumpType && {
          jumpType: data.jumpType
        },
      )
    })
  },
  // 分类页	页面展示
  categoryPageViewExpo: () => {
    NativeTrace.pageView({
      metaId: 69573,
      currPage: 'categoryPage',
    })
  },
  // 分类页	页面离开
  categoryPageViewExit: () => {
    NativeTrace.pageExist({
      metaId: 69574,
      currPage: 'categoryPage',
    })
  },
  // 分类页	组件曝光
  allCategoryExpo: () => {
    NativeTrace.event({
      metaId: 69576,
      serviceId: 'slipPage',
    })
  },
  // 分类页	点击分类
  allCategoryClick: (data: { buttonName: string }) => {
    NativeTrace.click({
      metaId: 69575,
      currModule: 'commendPage',
      props: {
        buttonName: data.buttonName
      }
    })
  },


  /**
   * --------------------------------以下是播放器埋点---------------------------
   */

  // 播放页	页面展示
  playerPageEntry: (data: { albumName: string, albumId: string, albumType: string }) => {
    NativeTrace.pageView({
      metaId: 69359,
      currPage: 'iotPlayerPage',
      props: {
        albumName: data.albumName,
        albumId: data.albumId,
        albumType: data.albumType,
      }
    })
  },
  // 播放页	页面离开
  playerPageExit: (data: { albumName: string, albumId: string, albumType: string }) => {
    NativeTrace.pageExist({
      metaId: 69360,
      currPage: 'iotPlayerPage',
      props: {
        albumName: data.albumName,
        albumId: data.albumId,
        albumType: data.albumType,
      }
    })
  },
  // 播放页	点击控制按钮
  playerControlClick: (data: { itemName: string, albumId: string, activityName?: string }) => {
    NativeTrace.click({
      metaId: 69361,
      currModule: 'iotPlayerPage',
      props: Object.assign(
        {
          itemName: data.itemName,
          albumId: data.albumId,
        },
        data.activityName && {
          activityName: data.activityName,
        }
      )
    })
  },
  // 播放页	开始播放
  playStart: (data: { playSource: string, payType: string, albumName: string, albumId: string, trackName: string, trackId: string, isTrial?: string }) => {
    NativeTrace.click({
      metaId: 66676,
      currModule: 'iotPlayerPage',
      props: Object.assign(
        {
          playSource: data.playSource,
          payType: data.payType,
          albumName: data.albumName,
          albumId: data.albumId,
          trackName: data.trackName,
          trackId: data.trackId,
        },
        data.isTrial && {
          isTrial: data.isTrial,
        }
      )
    })
  },
  // 播放页	结束播放
  playEnd: (data: { albumId: string, trackId: string, playDuration: string }) => {
    NativeTrace.click({
      metaId: 66676,
      currModule: 'iotPlayerPage',
      props: {
        albumId: data.albumId,
        trackId: data.trackId,
        playDuration: data.playDuration,
      }
    })
  }
}
