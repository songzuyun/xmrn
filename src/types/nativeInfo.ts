import { Env } from './common'

export type NativeInfo = {
  bundle: string
  rootTag: number
  initData: NativeInfoInitData
  updateLoginStatus: (isLogin: boolean) => void
}

export type NativeInfoInitData = {
  account: { isLogin: boolean }
  apiVersion: string
  bundleVersion: string
  env: NativeInfoInitDataEnv
  isChildProtectOpen?: boolean
  isDarkMode?: boolean
  isNewInstall?: boolean
  isNewVersion?: boolean

  // 跳转到二级页的参数
  title?: string
  cardid?: string
  cardSegmentId?: string
}

export type NativeInfoInitDataEnv = {
  envType: Env
  supportFullScreen?: boolean
}
