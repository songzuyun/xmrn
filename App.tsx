import React, { useEffect } from 'react'
import { NativeInfo } from './src/types/nativeInfo'
import AppPage from './src/components/AppPage'
import { NativeModules } from 'react-native'
import useTabs from './src/models/tabs'
import RootView from './src/RootView'

const App = (props: NativeInfo) => {
  const { fetchTabsData } = useTabs()

  useEffect(() => {
    // 请求第一个接口
    NativeModules.LoadTime.trace('firstRequest')
    init()
  }, [])

  const init = async () => {
    await fetchTabsData()
  }

  return (
    <AppPage
      nativeInfo={props}
      withoutStatusBarSetting
      withoutFullScreenSetting>
      <RootView {...props} />
    </AppPage>
  )
}

export default App
