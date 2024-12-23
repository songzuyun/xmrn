import React, { useEffect } from 'react'
import { Platform } from 'react-native'
import { setAndroidFullScreen, setAndroidStatusBar } from '@xmly/rn-utils'
import { DarkMode } from '@xmly/rn-sdk'
import { NativeInfo } from './src/types/nativeInfo'
import { AppPage } from '@xmly/react-native-app-page'

const AppLazy = React.lazy(() => import('./src/RootView'))

const App = (props: NativeInfo) => {
  useEffect(() => {
    /** 设置安卓端全屏和状态栏 */
    Platform.OS === 'android' && setAndroidFullScreen(true)

    /** 安卓设置状态栏 */
    // Platform.OS === 'android' && setAndroidStatusBar(false)

    /** 设置支持暗黑模式 */
    Platform.OS === 'ios' && DarkMode.setDarkModeEnable(true)
  }, [])

  return (
    <AppPage nativeInfo={props} withoutStatusBarSetting>
      <React.Suspense fallback={null}>
        <AppLazy {...props} />
      </React.Suspense>
    </AppPage>
  )
}

export default App
