import React, { memo, useEffect, useState } from 'react'
import { Image, View, NativeModules, StyleSheet, AppState, Alert } from 'react-native'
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
  const [commonParamOK, setCommonParamOK] = useState(false)
  const [schemeParamOK, setSchemeParamOK] = useState(false)
  const [appState, setAppState] = useState(AppState.currentState);

  const { fetchTabsData } = useTabs()
  const { getCommonParam, getSchemeParam } = useRequestStore()
  const { getAppInfo } = useAppInfoStore()

  const initialRouteNameIsHomePage = !(
    props.initData?.title &&
    props.initData?.cardid &&
    props.initData?.cardSegmentId
  )

  useEffect(() => {
    // 获取公共参数
    getCommonParam().then((res: any) => {
      setCommonParamOK(true)
    })
  }, [])

  useEffect(() => {
    if (!commonParamOK) return
    // 获取tab数据
    init()
    // 配置接口
    // getAppInfo()
  }, [commonParamOK])

  // 外部跳转专辑详情Scheme格式：tingcar://open?mobile=xxx&user_id=xxx&ctei=xxx&album_id=xxx&timestamp=xxx
  // mobile:密文手机号、user_id:云享听用户id、ctei:云享听设备id、album_id:专辑id、timestamp：时间戳
  // 处理Scheme打开APP（启动）
  useEffect(() => {
    getSchemeParam().then((res: any) => {
      setSchemeParamOK(true)
    })
  }, [])

  // 处理Scheme打开APP（后台进入前台）
  useEffect(() => {
    const handleAppStateChange = (nextAppState: any) => {
      // 当应用从后台切换到前台时
      if (appState === 'background' && nextAppState === 'active') {
        console.log('应用从后台进入前台');
        getSchemeParam().then((res: any) => {
          setSchemeParamOK(true)
        }).catch((err: any) => {
          console.log('----err', err);
        })
      }
      // 当应用从前台切换到后台时
      if (appState === 'active' && nextAppState === 'background') {
        console.log('应用从前台进入后台');
      }
      setAppState(nextAppState);
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      subscription.remove()
    };
  }, [appState]);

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

  // 先获取公共参数&Scheme参数
  if (!commonParamOK || !schemeParamOK) {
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
