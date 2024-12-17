import { safetyToString } from '@xmly/rn-utils'
import { NativeModules } from 'react-native'
// const { RNDeviceInfo } = NativeModules
// import { Env } from '../types/common'

interface User {
  [key: string]: any
  id?: string
  ip_address?: string
  email?: string
  username?: string
}

interface Tags {
  source: string // 用来判断主动上报错误的具体代码模块
  user?: User
  [key: string]: any
}

const SENTRY_RELEASE = '1.0.0'

export default class SentryUtils {
  static HAS_INIT = false

  static init = () => {
    return
  }

  static unmount = () => {
    SentryUtils.HAS_INIT = false
  }

  static async captureException(e: any, tags: Tags) {
    if (__DEV__) {
      console.warn('SentryUtils捕获到错误', tags.source, e)
      return
    }

    console.log(safetyToString(e))

    NativeModules.XMApm.log({
      type: 'apm_rn',
      subType: 'error',
      log: safetyToString(e),
    })
  }
}
