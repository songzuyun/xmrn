import { click, event, pageView } from '@xmly/xmlog-rn'
import NativeLog from '../specs/NativeLog'

export default {

  AiPlayerPageView: (data: { channelId: string, channelName: string, fromNew: string, currPage: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68717 , channelId = ${data.channelId}, channelName = ${data.channelName}`)
    pageView(68717, 'AI电台-播放页', { ...data })
  },

  channelListEntrance: (data: { channelId: string, channelName: string, currPage: string, xmRequestId: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68719 , channelId = ${data.channelId}, channelName = ${data.channelName}`)
    click(68719, undefined, { ...data })
  },

  channelBannerScroll: (data: { changeChannelType: string, changeChannelName: string, changeChannelId: string, currPage: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68720 , changeChannelType = ${data.changeChannelType}, changeChannelName = ${data.changeChannelName}`)
    event(68720, 'handSlip', {
      ...data
    })
  },

  channelFollow: (data: { channelId: string, channelName: string, isSubscribe: boolean, currPage: string, xmRequestId: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68721 , channelId = ${data.channelId}, channelName = ${data.channelName}, isSubscribe = ${data.isSubscribe}`)
    click(68721, undefined, { ...data, isSubscribe: data.isSubscribe.toString() })
  },
  // todo
  channelAiPartTitleHeader: (data: { trackId: string, trackName: string, albumId: string, albumName: string, channelId: string, currPage: string, xmRequestId: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68722 , trackId = ${data.trackId}, trackName = ${data.trackName}, channelId = ${data.channelId}`)
    click(68722, undefined, { 
      ...data
    })
  },

  channelPlay: (data: { adjustPlay: string, currPage: string, xmRequestId: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68723 , adjustPlay = ${data.adjustPlay}`)
    click(68723, undefined, { ...data })
  },

  channelPlayList: (data: { trackId: string, trackName: string, channelId: string, positionNew: number, currPage: string, xmRequestId: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68727 , trackId = ${data.trackId}, trackName = ${data.trackName}, channelId = ${data.channelId}, positionNew = ${data.positionNew}`)
    click(68727, undefined, { 
      ...data, 
      positionNew: data.positionNew.toString()
    })
  },

  channelListPageView: (data: { currPage: string, xmRequestId: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68724 , currPage = ${data.currPage}`)
    pageView(68724, "AIChannelListPage", { ...data })
  },

  myChannelCard: (data: { area: string, cardId: string, cardName: string, isplay: string, currPage: string, xmRequestId: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68728 , area = ${data.area}, cardId = ${data.cardId}, cardName = ${data.cardName}, isplay = ${data.isplay}`)
    click(68728, undefined, { 
      ...data, 
      isplay: data.isplay.toString()
    })
  },

  offcialChannelCard: (data: { area: string, cardId: string, cardName: string, isplay: string, currPage: string, xmRequestId: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68730 , area = ${data.area}, cardId = ${data.cardId}, cardName = ${data.cardName}, isplay = ${data.isplay}`)
    click(68730, undefined, { ...data })
  },


  channelCardMore: (data: { cardId: string, cardName: string, currPage: string, xmRequestId: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68729 , cardId = ${data.cardId}, cardName = ${data.cardName}`)
    click(68729, undefined, { ...data })
  },
  channelCreate: (data: { currPage: string, xmRequestId: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68731 , currPage = ${data.currPage}`)
    click(68731, undefined, { ...data })
  },

  // todo
  channelCreateSuccess: (data: { channelId: string, channelName: string, currPage: string, xmRequestId: string }) => {
    NativeLog.d('ai_channel_event_report', `event report 68732 , channelId = ${data.channelId}, channelName = ${data.channelName}`)
    event(68732, 'slipPage', { 
      ...data
    })
  },

  
}
