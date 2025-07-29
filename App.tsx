import React, { memo, useEffect, useState } from 'react'
import { Image, View, NativeModules, StyleSheet } from 'react-native'
import { NativeInfo } from './src/types/nativeInfo'
import AppPage from './src/components/AppPage'
import useTabs from './src/models/tabs'
import Router from './src/routes'
import ErrorBoundary from './src/components/ErrorBoundary'
import SentryUtils from './src/utils/sentryUtils'
import isEqual from 'lodash.isequal'
import { ContainerSizeProvider } from './src/context/ContainerSizeContext'
import GlobalStyleProvider from './src/context/GlobalStyleContext'
import NativeLoadTime from './src/specs/NativeLoadTime'
import { ChannelProvider } from './src/context/ChannelContext'
import { NetworkErrorView } from './src/components/DefaultLoading'
import useRequestStore from './src/store/useRequestStore'
import useAppInfoStore from './src/store/useAppInfoStore'

interface AppConfig {
  appKey: string;
  applicationId: string;
  channelName: string;
  enableAutoSize: boolean;
  enableImmerseStatusBar: boolean;
  enableVivid: boolean;
  enableWaterMark: boolean;
  enabledolby: boolean;
  fixedTheme: number;
  packageId: string;
  versionCode: number;
  versionName: string;
  buildTime: string;
  deviceId: string;
  RNVersion: string;
}
// 使用Context Provider包裹的内部App组件
const InnerApp = (props: NativeInfo) => {
  const [loading, setLoading] = useState(true)
  const { fetchTabsData } = useTabs()
  const { getCommonParam } = useRequestStore()
  const { getAppInfo } = useAppInfoStore()

  const initialRouteNameIsHomePage = !(
    props.initData?.title &&
    props.initData?.cardid &&
    props.initData?.cardSegmentId
  )

  useEffect(() => {
    init()
    getCommonParam().then((res: any) => {
      setLoading(false)
    })
    getAppInfo()
  }, [])

  const init = async () => {
    console.log('init', initialRouteNameIsHomePage)
    if (initialRouteNameIsHomePage) {
      // 请求第一个接口
      NativeLoadTime.trace('firstRequest')
      await fetchTabsData()
    } else {
    }
  }

  const handleRetry = () => {
    init()
  }

  const renderRootView = () => {
    return (
      <ErrorBoundary
        ErrorViewComponent={() => (
          <View
            style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <NetworkErrorView handlePress={handleRetry} />
          </View>
        )}
        catchCallback={({ error }) => {
          SentryUtils.captureException(error, {
            source: 'ErrorBoundary',
          })
        }}>
        <Router initialRouteNameIsHomePage={initialRouteNameIsHomePage} />
      </ErrorBoundary>
    )
  }

  //必须先拿到原生的公共请求参数才渲染主页面（消耗时间可忽略不计）
  if (loading) {
    return null
  }

  return (
    <AppPage
      nativeInfo={props}
      withoutStatusBarSetting
      withoutFullScreenSetting>
      {renderRootView()}
    </AppPage>
  )
}

// 应用主组件
const App = (props: NativeInfo) => {
  return (
    <GlobalStyleProvider>
      <ContainerSizeProvider>
        <ChannelProvider>
          {/* <RNImageProvider> */}
          <ChannelInitializer />
          <InnerApp {...props} />
          {/* </RNImageProvider> */}
        </ChannelProvider>
      </ContainerSizeProvider>
    </GlobalStyleProvider>
  )
}

// 渠道初始化组件
const ChannelInitializer = () => {
  // const { setChannel } = useChannel();

  // useEffect(() => {
  //   const initChannel = async () => {
  //     try {
  //       const env = await NativeModules.Env.getChannelConfig() as AppConfig
  //       console.log('env', env);
  //       await setChannel(env.channelName);
  //       console.log('渠道设置成功');
  //     } catch (e) {
  //       console.error('设置渠道失败', e);
  //     }
  //   };

  //   initChannel();
  // }, []);

  return null; // 这个组件不渲染任何内容
};

export default memo(App, isEqual)
