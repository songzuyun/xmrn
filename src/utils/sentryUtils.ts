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
    // if (SentryUtils.HAS_INIT) {
    //   return
    // }
    // SentryUtils.HAS_INIT = true
    // const Sentry = require('@xmly/sentry-react-native')
    // Sentry.init({
    //   dsn: 'https://0d7c4d521cbc455792204aebdfeffb96@websentry.ximalaya.com/3802',
    //   release: SENTRY_RELEASE,
    //   sampleRate: 0.1,
    // })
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
    // SentryUtils.init()
    // const Sentry = require('@xmly/sentry-react-native')
    // const deviceInfo = await RNDeviceInfo.getDeviceInfo()
    // const env: Env = await NativeModules.Env.getEnv()
    // Sentry.withScope(async (scope: any) => {
    //   if (tags) {
    //     const { source, user, ...rest } = tags
    //     user && scope.setUser(user)
    //     scope.setTags({ source, ...rest, env: env.envType, ...deviceInfo })
    //   }
    //   Sentry.captureException(e)
    // })
  }
}
