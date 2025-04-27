import React, { PropsWithChildren, useEffect, useMemo, useState } from 'react'
import isEqual from 'lodash.isequal'
import NativeInfoContext from '../../context/nativeInfoContext'
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context'
import {
  Appearance,
  NativeEventEmitter,
  NativeModules,
  Platform,
  StatusBar,
  StatusBarStyle,
  StyleProp,
  ViewStyle,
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
import { initDialog, destroyDialog } from '../../screens/Dialog/initDialog'
import PlayListDialog from '../../screens/Dialog/PlayListDialog'
import MoreSettingsDialog from '../../screens/Dialog/MoreSettings'
import SkipSettingsDialog from '../../screens/Dialog/SkipSetting'

import { PlayProgressProvider } from '../../context/playProgressContext'
import { PlayerPageInfoProvider } from '../../context/playerPageInfoContext'
import AiAgent from '../../screens/AiAgent'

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
      const res = await NativeModules.Business.getPlayBarHeight()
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


  useEffect(() => {
    // 初始化弹窗系统
    initDialog()

    return () => {
      // 清理弹窗系统
      destroyDialog()
    }
  }, [])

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

      // 先写死light
      setIsDarkMode(false)
    }
    // 初始化的时候校验一下暗黑状态
    handleThemeChange()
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


  const userInfoContextValue = useMemo(
    () => ({ loginStatus, detailInfo: userInfo }),
    [loginStatus, userInfo],
  )

  const [statusBarStyleForDark, statusBarStyleForLight] = statusBarStyleConfig

  return (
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
                          {children}
                          <PlayListDialog />
                          <MoreSettingsDialog />
                          <SkipSettingsDialog />
                        </AlbumLayoutProvider>
                      </ThemeContext.Provider>
                    </DarkModeContext.Provider>
                  </UserInfoContext.Provider>
                </PlayerPageInfoProvider>
              </PlayProgressProvider>
            </PlayListContext.Provider>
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
                  {children}
                  <AiAgent></AiAgent>
                  </AlbumLayoutProvider>
                </ThemeContext.Provider>
              </DarkModeContext.Provider>
            </UserInfoContext.Provider>
          </PlayStatusContext.Provider>
        </PlayBarHeightContext.Provider>
      </SafeAreaProvider>
    </NativeInfoContext.Provider>
  )
}

export default React.memo(AppPage, isEqual)
