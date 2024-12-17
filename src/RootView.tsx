// import { Toast } from '@xmly/rn-sdk'
import React, { useCallback, useMemo } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
// import { NativeInfoContext } from './context/nativeInfoContext'
import { NativeInfo } from './types/nativeInfo'
import SentryUtils from './utils/sentryUtils'
import MainTab from './screens/MainTab'
import ErrorView from './components/ErrorView'
type RootViewProps = NativeInfo

const RootView: React.FC<RootViewProps> = (props) => {
  return (
    <ErrorBoundary
      ErrorViewComponent={() => <ErrorView />}
      catchCallback={({ error }) => {
        SentryUtils.captureException(error, {
          source: 'ErrorBoundary',
        })
      }}>
      <MainTab />
    </ErrorBoundary>
  )
}

export default RootView
