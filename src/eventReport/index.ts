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
    pageView(60679, 'commendPage')
  },

  // 推荐页-banner  控件曝光
  recommendBannerExpo: (data: {
    amount: string, // 展示数量
  }) => {
    event(68716, 'slipPage', {
      ...data,
      xmRequestId: '', // 请求id
      exploreType: '1', // 曝光类型
      isDuplicateView: '0', // 是否重复曝光
      currPage: 'commendPage',
    })
  },

  // 推荐页-banner  点击事件
  recommendBannerClick: (data: {
    cardId: string, // 卡片id
    cardName: string, // 卡片名称
    card_subtitle: string, // 卡片副标题
    isplay: string, // true开始播放 flase 暂停播放
    card_type: string, // 自定义、官方、列表入口、一键听
    positionNew: string, // 相对位置（遇到多列时先左后右，后上下）
  }) => {
    click(68715, undefined, {
      ...data,
      xmRequestId: '',
      currPage: 'commendPage',
    })
  },


  // 推荐页-我的收听	曝光
  myListenExpo:  (data: { 
    amount: string, // 展示数量
  }) => {
    event(68690, 'slipPage', {
      ...data,
      xmRequestId: '',
      exploreType: '1', // 曝光类型
      isDuplicateView: '0', // 是否重复曝光
      currPage: 'commendPage',  // 当前页面
    })
  },

    // 推荐页-我的收听  点击事件
  myListenClick:  (data: { 
    trackId: string, // 音频id
    trackName: string, // 音频名称
    albumId: string, // 专辑id
    albumName: string, // 专辑名称
    playType: string, // 续播，播最新，待播
    rec_con: string, // 如“上次收听”等
    positionNew: string, // 相对位置（遇到多列时先左后右，后上下）
  }) => {
    click(68689, undefined, {
      ...data,
      xmRequestId: '', // 请求id
      exploreType: '1', // 曝光类型
      isDuplicateView: '0', // 是否重复曝光
    })
  },


  // 推荐页-最近常听	控件曝光
  recentlyListenExpo: () => {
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


  // 推荐页-排行榜-总榜  控件曝光
  recommendRankGroupExpo: (data: {
    exploreType: string // 0-滑动；1-首屏曝光；2-返回页面后的控件曝光
  }) => {
    event(61837, 'slipPage', {
      ...data,
      currPage: 'commendPage',
    })
  },

  // 推荐页-排行榜（入口样式）-查看全部	点击事件
  recommendRankGroupMoreClick: () => {
    click(61838, undefined, {
      currPage: 'commendPage',
    })
  },

  // 推荐页-排行榜（入口样式）	点击事件
  recommendRankGroupItemClick: (data: { rankId: string; rankName: string }) => {
    click(61836, undefined, {
      ...data,
      currPage: 'commendPage',
    })
  },

  // 推荐页-听单	控件曝光
  recommendListenListExpo: (data: {
    listeningListId: string
    listening_List_data: string
    listeningTitle: string
    specialId: string //听单ID
    contentId: string // 内容ID
    isDuplicateView: string
  }) => {
    event(60706, 'slipPage', {
      ...data,
      xmRequestId: '',
      currPage: 'commendPage',
    })
  },

  // 推荐页-听单 点击事件
  recommendListenListClick: (data: {
    contentId: string // 后台展示的内容，可能是专辑，直播，等等
    listeningListId: string
    listening_List_data: string
    listeningTitle: string
    specialId: string
    albumId: string
    albumName: string
    trackId: string
    trackName: string
    positionNew: string
  }) => {
    click(60705, undefined, {
      ...data,
      xmRequestId: '',
      currPage: 'commendPage',
    })
  },
   
  // 推荐页-听单-查看全部	点击事件
  recommendListenListAllClick: (data: {
    listeningListId: string
    listening_List_data: string
    listeningTitle: string
  }) => {
    click(60707, undefined, {
      ...data,
      xmRequestId: '',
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
  // 频道页 页面展示
  channelPageViewExpo: (data: { channelId: string; channelName: string }) => {
    pageView(61725, '频道页', {
      ...data,
    })
  },
  // 频道页-猜你喜欢 控件曝光 // TODO: 猜你喜欢返回的是常规听单module_type：11，所以这里不会单独上报
  channelPageGuessLikeExpo: (data: {
    channelId: string
    channelName: string
    albumId: string
  }) => {
    console.log('🍅🍅', 61728, data)
    event(61728, 'slipPage', {
      ...data,
      currPage: '频道页',
      exploreType: '频道页',
    })
  },
  // 频道页-猜你喜欢	点击事件 // TODO: 猜你喜欢返回的是常规听单module_type：11，所以这里不会单独上报
  channelPageGuessLikeClick: (data: {
    albumId: string
    channelId: string
    channelName: string
  }) => {
    console.log('🍅🍅', 61727, data)
    click(61727, undefined, {
      ...data,
      currPage: '频道页',
    })
  },
  // 频道页-排行榜	控件曝光 // TODO:暂无数据
  channelPageRankListExpo: (data: {
    channelId: string
    channelName: string
    rankId: string
    rankName: string
  }) => {
    console.log('🍅🍅', 61731, data)
    event(61731, 'slipPage', {
      ...data,
      currPage: '频道页',
      exploreType: '频道页',
    })
  },
  // 频道页-排行榜	点击事件  // TODO: 暂无数据
  channelPageRankListItemClick: (data: {
    channelId: string
    channelName: string
    rankId: string
    rankName: string
    contentId: string
  }) => {
    console.log('🍅🍅', 61730, data)
    click(61730, undefined, {
      ...data,
      currPage: '频道页',
    })
  },
  // 频道页-IP	控件曝光
  channelPageIpExpo: (data: { channelId: string; channelName: string }) => {
    event(61739, 'slipPage', {
      ...data,
      currPage: '频道页',
      exploreType: '频道页',
    })
  },
  // 频道页-IP	点击事件
  channelPageIpClick: (data: {
    channelId: string
    channelName: string
    contentId: string
    contentName: string
  }) => {
    click(61738, undefined, {
      ...data,
      currPage: '频道页',
    })
  },
  // 频道页-分类筛选	控件曝光
  channelPageSubCategoryExpo: (data: {
    channelId: string
    channelName: string
    album_sec_Classification: string
  }) => {
    event(61742, 'slipPage', {
      ...data,
      currPage: '频道页',
      exploreType: '频道页',
    })
  },
  // 	频道页-分类筛选-二级分类筛选	点击事件
  channelPageSubCategoryClick: (data: {
    channelId: string
    channelName: string
    album_sec_Classification: string
  }) => {
    click(61743, undefined, {
      ...data,
      currPage: '频道页',
    })
  },
  // 	频道页-分类筛选-查看全部 点击事件
  channelPageSubCategoryAllClick: (data: {
    channelId: string
    channelName: string
    album_sec_Classification: string
  }) => {
    click(61745, undefined, {
      ...data,
      currPage: '频道页',
    })
  },
  // // 	频道页-开通提示条	点击事件
  // channelPagePayVipTipClick: (data: {
  //   channelId: string
  //   channelName: string
  //   payStatus: string // 1：开通、2：续费
  //   activity_id: string
  //   sku_id: string
  // }) => {
  //   click(62033, undefined, {
  //     ...data,
  //     currPage: '频道页',
  //     xmRequestId: '',
  //   })
  // },
  // // 	频道页-开通提示条 控件曝光
  // channelPagePayVipTipExpo: (data: {
  //   channelId: string
  //   channelName: string
  //   activity_id: string
  // }) => {
  //   event(62034, 'slipPage', {
  //     ...data,
  //     currPage: '频道页',
  //     exploreType: '频道页',
  //   })
  // },
  // 	全景声页-专辑	点击事件
  panoramicSoundPageAlbumClick: (data: {
    albumId: string
    label_tab_id: string
  }) => {
    console.log('🍅🍅', 64329, data) // TODO: 暂无数据

    click(64329, undefined, {
      ...data,
      xmRequestId: '',
      currPage: 'panoramicSoundPage',
    })
  },
  // 	全景声页-专辑-查看更多	点击事件
  panoramicSoundPageAlbumAllClick: () => {
    console.log('🍅🍅', 64330) // TODO: 暂无数据
    click(64330, undefined, {
      xmRequestId: '',
      currPage: 'panoramicSoundPage',
    })
  },
}
