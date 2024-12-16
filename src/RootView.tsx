import { ErrorView } from '@xmly/rn-components'
import { Toast, XMAppVersionProvider } from '@xmly/rn-sdk'
import React, { Suspense, useCallback, useMemo } from 'react'
import { Provider } from 'react-redux'
import ErrorBoundary from './components/ErrorBoundary'
import { NativeInfoContext } from './context/nativeInfoContext'
import Router from './router'
import { store } from './store'
import { NativeInfo } from './types/nativeInfo'
import SentryUtils from './utils/sentryUtils'
import ScreenProvider from './context/ScreenContext'
type RootViewProps = NativeInfo

const RootView: React.FC<RootViewProps> = (props) => {
  // will_remove_in_prod_block:start
  const ejectMambaConsole = useMemo(() => {
    try {
      if (require('../package.json').mambaId) {
        const MambaConsoleLazy = React.lazy(() => import('@xmly/mamba-console'))
        return (
          <Suspense fallback={null}>
            <MambaConsoleLazy keepLogNumber={500} />
          </Suspense>
        )
      } else {
        return null
      }
    } catch (err) {
      console.log(err)
      return null
    }
  }, [])
  // will_remove_in_prod_block:end

  const updateLoginStatus = useCallback((isLogin: boolean) => {
    props.initData.account.isLogin = isLogin
  }, [])

  const nativeInfoContextValue = useMemo(
    () => ({
      ...props,
      updateLoginStatus,
    }),
    [props],
  )

  const reload = () => {
    Toast.info('reload')
  }

  return (
    <ErrorBoundary
      ErrorViewComponent={() => <ErrorView reload={reload} />}
      catchCallback={({ error }) => {
        SentryUtils.captureException(error, {
          source: 'ErrorBoundary',
        })
      }}>
      <XMAppVersionProvider>
        <NativeInfoContext.Provider value={nativeInfoContextValue}>
          <Provider store={store}>
            <ScreenProvider>
              <Router />
            </ScreenProvider>
          </Provider>
          {typeof ejectMambaConsole === 'undefined' ? null : ejectMambaConsole}
        </NativeInfoContext.Provider>
      </XMAppVersionProvider>
    </ErrorBoundary>
  )
}

export default RootView
