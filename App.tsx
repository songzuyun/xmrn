import React, { useEffect } from 'react'
import { Platform } from 'react-native'
import { setAndroidFullScreen, setAndroidStatusBar } from '@xmly/rn-utils'
import { DarkMode } from '@xmly/rn-sdk'
import { NativeInfo } from './src/types/nativeInfo'
import AppPage from './src/components/AppPage'

const AppLazy = React.lazy(() => import('./src/RootView'))

const App = (props: NativeInfo) => {
  return (
    <AppPage nativeInfo={props} withoutStatusBarSetting>
      <React.Suspense fallback={null}>
        <AppLazy {...props} />
      </React.Suspense>
    </AppPage>
  )
}

export default App
