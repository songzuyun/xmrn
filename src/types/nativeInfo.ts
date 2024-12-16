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
}

export type NativeInfoInitDataEnv = {
  envType: Env
  supportFullScreen?: boolean
}
