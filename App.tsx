import React from 'react'
import { NativeInfo } from './src/types/nativeInfo'
import AppPage from './src/components/AppPage'

const AppLazy = React.lazy(() => import('./src/RootView'))

const App = (props: NativeInfo) => {
  return (
    <AppPage
      nativeInfo={props}
      withoutStatusBarSetting
      withoutFullScreenSetting>
      <React.Suspense fallback={null}>
        <AppLazy {...props} />
      </React.Suspense>
    </AppPage>
  )
}

export default App
