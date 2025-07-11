import { click, event, pageView } from '@xmly/xmlog-rn'

export default {

  AiPlayerPageView: (data: { channelId: string, channelName: string, fromNew: string, currPage: string }) => {
    pageView(68717, 'AI电台-播放页', { ...data })
  },

  channelListEntrance: (data: { channelId: string, channelName: string, currPage: string, xmRequestId: string }) => {
    click(68719, undefined, { ...data })
  },

  channelBannerScroll: (data: { changeChannelType: string, changeChannelName: string, changeChannelId: string, currPage: string }) => {
    event(68720, 'handSlip', {
      ...data
    })
  },

  channelFollow: (data: { channelId: string, channelName: string, isSubscribe: boolean, currPage: string, xmRequestId: string }) => {
    click(68721, undefined, { ...data, isSubscribe: data.isSubscribe.toString() })
  },
  // todo
  channelAiPartTitleHeader: (data: { trackId: string, trackName: string, albumId: string, albumName: string, channelId: string, currPage: string, xmRequestId: string }) => {
    click(68722, undefined, { 
      ...data
    })
  },

  channelPlay: (data: { adjustPlay: string, currPage: string, xmRequestId: string }) => {
    click(68723, undefined, { ...data })
  },

  channelPlayList: (data: { trackId: string, trackName: string, channelId: string, positionNew: number, currPage: string, xmRequestId: string }) => {
    click(68727, undefined, { 
      ...data, 
      positionNew: data.positionNew.toString()
    })
  },

  channelListPageView: (data: { currPage: string, xmRequestId: string }) => {
    pageView(68724, "AIChannelListPage", { ...data })
  },

  myChannelCard: (data: { area: string, cardId: string, cardName: string, isplay: string, currPage: string, xmRequestId: string }) => {
    click(68728, undefined, { 
      ...data, 
      isplay: data.isplay.toString()
    })
  },

  offcialChannelCard: (data: { area: string, cardId: string, cardName: string, isplay: string, currPage: string, xmRequestId: string }) => {
    click(68730, undefined, { ...data })
  },


  channelCardMore: (data: { cardId: string, cardName: string, currPage: string, xmRequestId: string }) => {
    click(68729, undefined, { ...data })
  },
  channelCreate: (data: { currPage: string, xmRequestId: string }) => {
    click(68731, undefined, { ...data })
  },

  // todo
  channelCreateSuccess: (data: { channelId: string, channelName: string, currPage: string, xmRequestId: string }) => {
    event(68732, 'slipPage', { 
      ...data
    })
  },

  
}
