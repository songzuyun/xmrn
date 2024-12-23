import React from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import { NativeInfo } from './types/nativeInfo'
import SentryUtils from './utils/sentryUtils'
import HomePage from './screens/HomePage'
import ErrorView from './components/ErrorView'
import { useApp } from '@xmly/react-native-app-page'
import { ThemeContext } from './context/themeContext'
import themes from './theme'

type RootViewProps = NativeInfo

const RootView: React.FC<RootViewProps> = () => {
  const { isDarkMode } = useApp()
  return (
    <ThemeContext.Provider value={isDarkMode ? themes.dark : themes.light}>
      <ErrorBoundary
        ErrorViewComponent={() => <ErrorView />}
        catchCallback={({ error }) => {
          SentryUtils.captureException(error, {
            source: 'ErrorBoundary',
          })
        }}>
        <HomePage />
      </ErrorBoundary>
    </ThemeContext.Provider>
  )
}

export default RootView
