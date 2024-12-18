import React from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import { NativeInfo } from './types/nativeInfo'
import SentryUtils from './utils/sentryUtils'
import HomePage from './screens/HomePage'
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
      <HomePage />
    </ErrorBoundary>
  )
}

export default RootView
