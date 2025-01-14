import React from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import { NativeInfo } from './types/nativeInfo'
import SentryUtils from './utils/sentryUtils'
// import HomePage from './screens/HomePage'
import CommonView from './components/CommonView'
import { Image, View } from 'react-native'
import { xmUIEle } from './utils/bigScreen'
import default_none_wifi from './appImages/default_none_wifi'
import useTabs from './models/tabs'
import Router from './routes'

type RootViewProps = NativeInfo

const RootView: React.FC<RootViewProps> = () => {
  const { fetchTabsData } = useTabs()
  const handleRetry = () => {
    fetchTabsData()
  }
  return (
    <ErrorBoundary
      ErrorViewComponent={() => (
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <CommonView
            label='噢，你的网络出国旅游了'
            renderImage={() => {
              return (
                <Image
                  style={{
                    width: xmUIEle(240),
                    height: xmUIEle(240),
                  }}
                  source={default_none_wifi}
                />
              )
            }}
            handlePress={handleRetry}
          />
        </View>
      )}
      catchCallback={({ error }) => {
        SentryUtils.captureException(error, {
          source: 'ErrorBoundary',
        })
      }}>
      <Router />
    </ErrorBoundary>
  )
}

export default RootView
