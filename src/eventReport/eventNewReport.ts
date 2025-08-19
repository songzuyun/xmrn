import { click, event, pageView, pageExit } from '@xmly/xmlog-rn'
import NativeTrace from "../specs/NativeTrace";

export default {
  // 推荐页-活动弹框展示
  activityExpo: (data: { appkey: string, activityName: string, url: string, jumpType: string }) => {
    NativeTrace.pageView({
      metaId: '63218',
      currPage: 'commendPage',
      props: {
        appkey: data.appkey, activityName: data.activityName, url: data.url, jumpType: data.jumpType
      }
    })
  },
  // 推荐页-活动弹框点击
  activityConfirmClick: (data: { appkey: string, activityName: string, url: string, jumpType: string, buttonName: string }) => {
    NativeTrace.click({
      metaId: '69334',
      currModule: 'commendPage',
      props: {
        appkey: data.appkey, activityName: data.activityName, url: data.url, jumpType: data.jumpType, buttonName: data.buttonName
      }
    })
  },
  // 推荐页-活动弹框取消
  activityCancelClick: (data: { appkey: string, activityName: string, url: string, jumpType: string, buttonName: string }) => {
    NativeTrace.click({
      metaId: '69334',
      currModule: 'commendPage',
      props: {
        appkey: data.appkey, activityName: data.activityName, url: data.url, jumpType: data.jumpType, buttonName: data.buttonName
      }
    })
  },

  // 我的页	页面展示
  myPageViewExpo: () => {
    NativeTrace.pageView({
      metaId: '69364',
      currPage: 'mePage',
    })
  },
}
