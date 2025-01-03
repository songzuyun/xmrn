import { click, event, pageView } from '@xmly/xmlog-rn'

export default {
  // 首页 页面展示
  pageViewExpo: (data: { tabType: string }) => {
    pageView(60666, 'homePage', { ...data })
  },
  // 首页-搜索入口 点击事件
  searchEntryClick: () => {
    click(60668, undefined, {
      currPage: 'homePage',
    })
  },
  // 首页-内容tab	点击事件
  contentTabClick: (data: { tabType: string; tabname: string }) => {
    click(60670, undefined, {
      ...data,
      currPage: 'homePage',
    })
  },
  // 首页-内容tab	手势滑动事件
  contentTabScroll: (data: { slip: string /** 1：左滑 2：右滑 */ }) => {
    event(60671, 'handSlip', {
      ...data,
      currPage: 'homePage	',
    })
  },
  // 首页-全部分类入口	点击事件
  allCategoryEntryClick: () => {
    click(60672, undefined, {
      currPage: 'homePage',
    })
  },
  // 首页-全部分类页 点击事件
  allCategoryClick: (data: { tabType: string; tabname: string }) => {
    click(60673, undefined, {
      ...data,
      currPage: 'homePage',
    })
  },

  // 推荐页	页面展示
  recommendPageViewExpo: () => {
    console.log('推荐页上报曝光事件')
    pageView(60679, 'commendPage')
  },

  // 推荐页-最近常听	控件曝光
  recentlyListenExpo: () => {
    console.log('最近常听上报曝光事件')
    event(60687, 'slipPage', {
      exploreType: 'commendPage',
      currPage: 'commendPage',
    })
  },
  // 推荐页-最近常听	点击事件
  recentlyListenClick: (data: { albumId: string }) => {
    click(60686, undefined, {
      ...data,
      currPage: 'commendPage',
    })
  },
  // 推荐-最近常听-查看全部
  recentlyListenAllClick: () => {
    click(60688, undefined, {
      currPage: 'commendPage',
    })
  },
  // 推荐页-猜你喜欢	控件曝光
  guessLikeExpo: (data: {
    ubtTraceId: string
    rec_trace: string
    rec_src: string
    albumId: string
  }) => {
    event(60698, 'slipPage', {
      ...data,
      currPage: 'commendPage',
      exploreType: 'commendPage',
    })
  },
  // 推荐页-猜你喜欢	点击事件
  guessLikeClick: (data: {
    ubtTraceId: string
    rec_trace: string
    rec_src: string
    albumId: string
  }) => {
    click(60697, undefined, {
      ...data,
      currPage: 'commendPage',
    })
  },
  // 推荐页-排行榜（入口样式）-查看全部	点击事件
  recommendRankAllClick: (data: { rankId: string; rankName: string }) => {
    click(61838, undefined, {
      ...data,
      currPage: 'commendPage',
    })
  },
  // 推荐页-排行榜（入口样式）	点击事件
  recommendRankItemClick: (data: { rankId: string; rankName: string }) => {
    click(61836, undefined, {
      ...data,
      currPage: 'commendPage',
    })
  },
  recommendRankListExpo: () => {
    event(61837, 'slipPage', {
      currPage: 'commendPage',
      exploreType: 'commendPage',
    })
  },
  // 推荐页-听单	控件曝光
  recommendListenListExpo: (data: {
    listeningListId: string
    listening_List_data: string
    listeningTitle: string
    xmRequestId: string
    exploreType: string
    isDuplicateView: string
  }) => {
    event(60706, 'slipPage', {
      ...data,
      currPage: 'commendPage',
    })
  },
  // 推荐页-听单 点击事件
  recommendListenListClick: (data: {
    contentId: string
    listeningListId: string
    listening_List_data: string
    listeningTitle: string
    xmRequestId: string
  }) => {
    click(60705, undefined, {
      ...data,
      currPage: 'commendPage',
    })
  },
  // 推荐页-听单-查看全部	点击事件
  recommendListenListAllClick: (data: {
    listeningListId: string
    listening_List_data: string
    listeningTitle: string
    xmRequestId: string
  }) => {
    click(60707, undefined, {
      ...data,
      currPage: 'commendPage',
    })
  },

  // 我的页	页面展示
  myPageViewExpo: () => {
    pageView(61666, 'myPage')
  },
  // 我的页-头像昵称	点击事件
  myPageAvatarClick: () => {
    click(61668, undefined, {
      currPage: 'myPage',
    })
  },
  // 我的页-购买会员入口	点击事件
  // payStatus: 1：开通、2：续费
  myPageBuyVipClick: (data: { payStatus: string }) => {
    click(61669, undefined, {
      ...data,
      currPage: 'myPage',
    })
  },
  // 我的页-已购内容	点击事件
  myPagePaidContentClick: () => {
    click(61673, undefined, {
      currPage: 'myPage',
    })
  },
  // 我的页-设置	点击事件
  myPageSettingsClick: () => {
    click(61675, undefined, {
      currPage: 'myPage',
    })
  },
  // 我的页-订阅列表	控件曝光
  myPageSubscriptionListExpo: () => {
    event(61677, 'slipPage', {
      currPage: 'myPage',
      exploreType: 'myPage',
    })
  },
  // 我的页-订阅列表	点击事件
  myPageSubscriptionItemClick: (data: { albumId: string }) => {
    click(61676, undefined, {
      ...data,
      currPage: 'myPage',
    })
  },
  // 我的页-订阅列表-查看全部	点击事件
  myPageSubscriptionAllClick: () => {
    click(61678, undefined, {
      currPage: 'myPage',
    })
  },
  // 我的页-历史记录列表-查看全部	点击事件
  myPageHistoryAllClick: () => {
    click(61680, undefined, {
      currPage: 'myPage',
    })
  },
  // 我的页-历史记录列表 控件曝光
  myPageHistoryListExpo: () => {
    event(61681, 'slipPage', {
      currPage: 'myPage',
      exploreType: 'myPage',
    })
  },
  // 我的页-历史记录列表	点击事件
  myPageHistoryItemClick: (data: { trackId: string }) => {
    click(61679, undefined, {
      ...data,
      currPage: 'myPage',
    })
  },
}
