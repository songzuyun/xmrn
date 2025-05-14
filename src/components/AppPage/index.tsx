import React, { PropsWithChildren, useEffect, useMemo, useState, useCallback } from 'react'
import isEqual from 'lodash.isequal'
import NativeInfoContext from '../../context/nativeInfoContext'
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context'
import {
  Appearance,
  DeviceEventEmitter,
  NativeEventEmitter,
  NativeModules,
  Platform,
  StatusBar,
  StatusBarStyle,
  StyleProp,
  ViewStyle
} from 'react-native'
import DarkModeContext from '../../context/darkModeContext'
import rnEnv from '../../utils/rnEnv'
import { xmCarUIEle } from '../../utils/bigScreen'
import { UserInfoContext } from '../../context/userInfoContext'
import { PlayBarHeightContext } from '../../context/playBarHeightContext'
import PlayStatusContext, { PlaybackState, PlayStatusContextType } from '../../context/playStatusContext'
import PlayListContext, { PlayListContextType } from '../../context/PlayListContext'
import UserLoginStatus from '../../types/userLoginStatus'
import { AccountGetUserInfoData } from '../../types/accountGetUserInfoData'
import { setAndroidFullScreen, setAndroidStatusBar } from '@xmly/rn-utils'
import { ThemeContext } from '../../context/themeContext'
import themes from '../../theme'
import useTabs from '../../models/tabs'
import { GlobalEventEmitter } from '@xmly/rn-sdk'
import { AlbumLayoutProvider } from '../../context/AlbumlayoutContext'
import Dialog from '../Dialog'

import { PlayProgressProvider } from '../../context/playProgressContext'
import { PlayerPageInfoProvider } from '../../context/playerPageInfoContext'
import { OnJumpToPageChangedProvider } from '../../context/onJumpToPageChangedContext'

import Agent, { AgentParams } from '../../screens/Agent'
import { WebSocketProvider } from '../../context/webSocketService'
import { AISubtitleProvider } from '../../context/AISubtitleContext'
import { TrackListProvider } from '../../context/AlbumListContext'
import AudioRecordPermissionDialog from '../AudioRecordPermissionDialog'
import { useAudioPermission } from '../../hooks/useAudioPermission'

type Props = {
  statusBarStyleReverse?: boolean
  onSetSafeAreaContainerStyle?: ({
    isDarkMode,
  }: {
    isDarkMode: boolean
  }) => StyleProp<ViewStyle>
  nativeInfo: any
  withoutStatusBarSetting?: boolean
  withoutFullScreenSetting?: boolean
}

const AccountEventEmitter = new NativeEventEmitter(NativeModules.Account)

const isIOS = Platform.OS === 'ios'
const isAndroid = Platform.OS === 'android'

const statusBarStyleConfig: StatusBarStyle[] = ['light-content', 'dark-content']

const AppPage: React.FC<PropsWithChildren<Props>> = ({
  onSetSafeAreaContainerStyle,
  statusBarStyleReverse,
  nativeInfo,
  children,
  withoutStatusBarSetting,
  withoutFullScreenSetting,
}) => {
  rnEnv.setEnv(nativeInfo.initData.env.envType)

  const [userInfo, setUserInfo] = useState<AccountGetUserInfoData | null>(null)

  const [isDarkMode, setIsDarkMode] = useState(
    Appearance.getColorScheme() === 'dark',
  )
  const [playBarHeight, setPlayBarHeight] = useState(xmCarUIEle(0))
  const [loginStatus, setLoginStatus] = useState<UserLoginStatus>(
    nativeInfo?.initData?.account?.isLogin
      ? UserLoginStatus.login
      : UserLoginStatus.notLogin,
  )
  const [playStatus, setPlayStatus] = useState<PlayStatusContextType>({
    isPlaying: false,
    state: PlaybackState.STATE_NONE,
    mediaId: '',
    mediaInfo: null,
  })

  const [playList, setPlayList] = useState<PlayListContextType>({
    playList: null,
  })

  const { updateUserTabDetail } = useTabs()
  const getUserLoginStatus = async () => {
    try {
      const res: AccountGetUserInfoData =
        await NativeModules.Account.getUserInfo()
      setLoginStatus(
        res.isLogin ? UserLoginStatus.login : UserLoginStatus.notLogin,
      )
      setUserInfo(res)
    } catch (err) {
      console.log(err)
      setLoginStatus(UserLoginStatus.notLogin)
    }
  }

  const getPlayBarHeight = async () => {
    try {
      const res = await NativeModules.ActivityConfig.getPlayBarHeight()
      console.log('🌭🌭🌭getPlayBarHeight', res)
      setPlayBarHeight(res)
    } catch (error) {
      console.log('getPlayBarHeight', error)
    }
  }

  useEffect(() => {
    setAndroidFullScreen(isAndroid && !withoutFullScreenSetting)
    isAndroid &&
      !withoutStatusBarSetting &&
      setAndroidStatusBar(nativeInfo.isDarkMode ? false : true)
    getUserLoginStatus()
    getPlayBarHeight()
  }, [])

  const handleUserInfoUpdated = async () => {
    try {
      const res: AccountGetUserInfoData =
        await NativeModules.Account.getUserInfo()
      console.log('🍒🍒🍒🍒handleUserInfoUpdated', res)
      setUserInfo(res)
      setLoginStatus(
        res.isLogin ? UserLoginStatus.login : UserLoginStatus.notLogin,
      )
      updateUserTabDetail()
    } catch (err) { }
  }

  const handlePlayStatusChange = (status: PlayStatusContextType): void => {
    console.log('🎵🎵🎵 播放状态更新', status)
    setPlayStatus(status)
  }

  const handlePlayListChange = (list: PlayListContextType): void => {
    console.log('🎵🎵🎵 播放列表更新', list)
    setPlayList(list)
  }

  const [showAgent, setShowAgent] = useState<{ visible: boolean; params?: AgentParams }>({ visible: false });
  const { checkPermission, requestPermission } = useAudioPermission();
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);

  const handleShowAgent = useCallback(async (params?: AgentParams) => {
    console.log('angent_dialog', "显示弹窗。。。。。")
    const status = await checkPermission();
    if (status === 'granted') {
      console.log('angent_dialog', "已显示。。。。")
      setShowAgent({ visible: true, params });
    } else {
      setShowPermissionDialog(true);
    }
  }, [checkPermission]);

  useEffect(() => {
    const userInfoUpdatedListener = AccountEventEmitter.addListener(
      'onUserInfoUpdated',
      handleUserInfoUpdated,
    )
    return () => {
      userInfoUpdatedListener.remove()
    }
  }, [])

  useEffect(() => {
    const playStatusChangeListener = GlobalEventEmitter.addListener(
      'onPlayStatusChanged',
      handlePlayStatusChange,
    )

    return () => {
      playStatusChangeListener.remove()
    }
  }, [])

  useEffect(() => {
    const playListChangeListener = GlobalEventEmitter.addListener(
      'onPlayListChanged',
      handlePlayListChange,
    )

    return () => {
      playListChangeListener.remove()
    }
  }, [])

  useEffect(() => {

    GlobalEventEmitter.addListener('CONFIG_UI_MODE_CHANGED', (isDarkMode: boolean) => {
      setIsDarkMode(isDarkMode)
    })


    const handleThemeChange = async () => {
      let isDarkModeFromNative = Appearance.getColorScheme() === 'dark'
      try {
        isDarkModeFromNative = await NativeModules.XMDarkMode.isDarkMode()
      } catch (err) {
        console.log(err)
      }
      const colorScheme: 'light' | 'dark' = Appearance.getColorScheme() ?? 'light'

      const isDarkModeFromRN = colorScheme === 'dark' ? true : false

      const isDarkModeFinal =
        isDarkModeFromNative !== isDarkModeFromRN
          ? isDarkModeFromNative
          : isDarkModeFromRN

      setIsDarkMode(isDarkModeFinal)
    }
    // 初始化的时候校验一下暗黑状态
    handleThemeChange()
    return () => {
      GlobalEventEmitter.removeListener('CONFIG_UI_MODE_CHANGED')
    }
  }, [])
  useEffect(() => {
    // 初始化播放状态模块
    const initPlayStatus = async () => {
      try {
        // 调用 Native 模块的初始化方法（如果有）
        // 获取初始播放状态
        const initialStatus = await NativeModules.RNAudioPlayer.getPlayStatus();
        console.log('initialStatus', initialStatus)
        setPlayStatus({
          isPlaying: initialStatus.isPlaying,
          state: initialStatus.state,
          mediaId: initialStatus.mediaId,
          mediaInfo: initialStatus.mediaInfo,
        });
      } catch (error) {
        console.log('初始化播放状态模块失败', error);
      }
    };

    initPlayStatus();

    // 事件监听已经在你的代码中设置了：
    // const playStatusChangeListener = GlobalEventEmitter.addListener(
    //   'onPlayStatusChange',
    //   handlePlayStatusChange,
    // );

    // 返回清理函数
    return () => {

    };
  }, []);
  useEffect(() => {
    // 监听显示事件
    const showListener = DeviceEventEmitter.addListener('showAgentDialog', handleShowAgent);
    // 监听隐藏事件
    const hideListener = DeviceEventEmitter.addListener('hideAgentDialog', () => {
      setShowAgent({ visible: false });
    });
    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, [handleShowAgent]);

  const userInfoContextValue = useMemo(
    () => ({ loginStatus, detailInfo: userInfo }),
    [loginStatus, userInfo],
  )

  const [statusBarStyleForDark, statusBarStyleForLight] = statusBarStyleConfig

  return (
    <OnJumpToPageChangedProvider>
      <NativeInfoContext.Provider value={nativeInfo}>
        <SafeAreaProvider
          initialMetrics={initialWindowMetrics}
          style={[
            { marginTop: xmCarUIEle(-15) },
            typeof onSetSafeAreaContainerStyle === 'function'
              ? onSetSafeAreaContainerStyle({ isDarkMode })
              : undefined
          ]}>
          <PlayBarHeightContext.Provider value={playBarHeight}>
            <PlayStatusContext.Provider value={playStatus}>
              <PlayListContext.Provider value={playList}>
                <TrackListProvider>
                  <PlayProgressProvider>
                    <PlayerPageInfoProvider>
                      <UserInfoContext.Provider value={userInfoContextValue}>
                        <DarkModeContext.Provider value={isDarkMode}>
                          <ThemeContext.Provider
                            value={isDarkMode ? themes.dark : themes.light}>
                            {isIOS && !withoutStatusBarSetting ? (
                              <StatusBar
                                barStyle={
                                  statusBarStyleReverse
                                    ? isDarkMode
                                      ? statusBarStyleForLight
                                      : statusBarStyleForDark
                                    : isDarkMode
                                      ? statusBarStyleForDark
                                      : statusBarStyleForLight
                                }
                              />
                            ) : null}
                            <AlbumLayoutProvider>
                              <WebSocketProvider>
                                <AISubtitleProvider>
                                  {children}
                                  {showAgent.visible && <Agent params={showAgent.params} />}
                                  <Dialog />
                                  {showPermissionDialog && (
                                    <AudioRecordPermissionDialog
                                      visible={showPermissionDialog}
                                      onClose={() => setShowPermissionDialog(false)}
                                    />
                                  )}
                                </AISubtitleProvider>
                              </WebSocketProvider>
                            </AlbumLayoutProvider>
                          </ThemeContext.Provider>
                        </DarkModeContext.Provider>
                      </UserInfoContext.Provider>
                    </PlayerPageInfoProvider>
                  </PlayProgressProvider>
                </TrackListProvider>
              </PlayListContext.Provider>
            </PlayStatusContext.Provider>
          </PlayBarHeightContext.Provider>
        </SafeAreaProvider>
      </NativeInfoContext.Provider>
    </OnJumpToPageChangedProvider>)
}

export default React.memo(AppPage, isEqual)
