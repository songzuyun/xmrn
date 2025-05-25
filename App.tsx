import React, { memo, useEffect } from 'react'
import { Image, View, NativeModules, StyleSheet } from 'react-native'
import { NativeInfo } from './src/types/nativeInfo'
import AppPage from './src/components/AppPage'
import useTabs from './src/models/tabs'
import Router from './src/routes'
import ErrorBoundary from './src/components/ErrorBoundary'
import SentryUtils from './src/utils/sentryUtils'
import CommonView from './src/components/CommonView'
import { xmCarUIEle } from './src/utils/bigScreen'
import default_none_wifi from './src/appImages/default_none_wifi'
import isEqual from 'lodash.isequal'
import { ContainerSizeProvider } from './src/context/ContainerSizeContext'
import GlobalStyleProvider from './src/context/GlobalStyleContext'
import RNImageProvider from './src/context/RNImageProvider'
import { ChannelProvider, useChannel } from './src/context/ChannelContext'
import { initChannelComponents } from './src/components'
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
  const { fetchTabsData } = useTabs()
  const initialRouteNameIsHomePage = !(
    props.initData?.title &&
    props.initData?.cardid &&
    props.initData?.cardSegmentId
  )

  useEffect(() => {
    init()
  }, [])

  const init = async () => {
    if (initialRouteNameIsHomePage) {
      // 请求第一个接口
      NativeModules.LoadTime.trace('firstRequest')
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
            <CommonView
              label='噢，你的网络出国旅游了'
              renderImage={() => {
                return (
                  <Image
                    style={{
                      width: xmCarUIEle(240),
                      height: xmCarUIEle(240),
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
        <Router initialRouteNameIsHomePage={initialRouteNameIsHomePage} />
      </ErrorBoundary>
    )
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
