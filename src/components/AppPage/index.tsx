import React, { PropsWithChildren, useEffect, useMemo, useState, useCallback } from 'react'
import isEqual from 'lodash.isequal'
import NativeInfoContext from '../../context/nativeInfoContext'
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context'
import {
  Alert,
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
import PlayStatusContext, { PlayStatusProvider, usePlayStatusUpdate, PlaybackState, PlayStatusContextType } from '../../context/playStatusContext'
import PlayListContext, { PlayListProvider, usePlayListUpdate, PlayListContextType, PlayListOperationType } from '../../context/PlayListContext'
import UserLoginStatus from '../../types/userLoginStatus'
import { AccountGetUserInfoData } from '../../types/accountGetUserInfoData'
import { safetyToString, setAndroidFullScreen, setAndroidStatusBar } from '@xmly/rn-utils'
import { ThemeContext } from '../../context/themeContext'
import themes from '../../theme'
import useTabs from '../../models/tabs'
import { GlobalEventEmitter } from '@xmly/rn-sdk'
import { AlbumLayoutProvider } from '../../context/AlbumlayoutContext'
import Dialog from '../Dialog'

import { PlayProgressProvider } from '../../context/playProgressContext'
import { PlayerPageInfoProvider } from '../../context/playerPageInfoContext'
import { OnJumpToPageChangedProvider } from '../../context/onJumpToPageChangedContext'
import { PlayListRefreshProvider } from '../../context/playListRefreshContext'

import Agent, { AgentParams } from '../../screens/Agent'
import { WebSocketProvider } from '../../context/webSocketService'
import { AISubtitleProvider } from '../../context/AISubtitleContext'
import AudioRecordPermissionDialog from '../AudioRecordPermissionDialog'
import { useAudioPermission } from '../../hooks/useAudioPermission'

import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer'
import NativeAccount from '../../specs/NativeAccount'
import NativeXMDarkMode from '../../specs/NativeXMDarkMode'

import { MediaMetadataProvider } from '../../context/MediaMetadataContext'
import { MediaPlaybackStatusProvider } from '../../context/MediaPlaybackStatusContext'
import RNImageProvider from '../../context/RNImageProvider'
import { getTokenByMobile, getTokenByMobileHB, getUserInfo } from "../../services/api"
import useRequestStore, { userParamInterface } from "../../store/useRequestStore"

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

const AccountEventEmitter = new NativeEventEmitter(NativeAccount)

const isIOS = Platform.OS === 'ios'
const isAndroid = Platform.OS === 'android'

const statusBarStyleConfig: StatusBarStyle[] = ['light-content', 'dark-content']

// 播放状态管理组件
const PlayStatusManager: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [playStatus, setPlayStatus] = usePlayStatusUpdate();

  useEffect(() => {
    const initPlayStatus = async () => {
      try {
        const initialStatus = await NativeRNAudioPlayer.getPlayStatus();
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

    const playStatusChangeListener = GlobalEventEmitter.addListener(
      'onPlayStatusInfoChanged',
      (status: PlayStatusContextType) => {
        console.log('🎵🎵🎵 播放状态更新', status)
        setPlayStatus(status)
      }
    )

    return () => {
      playStatusChangeListener.remove()
    }
  }, [setPlayStatus]);

  return <>{children}</>;
};

// 播放列表管理组件
const PlayListManager: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [, setPlayList] = usePlayListUpdate();

  useEffect(() => {
    const playListChangeListener = GlobalEventEmitter.addListener(
      'onPlayListChanged',
      (list: PlayListContextType) => {
        const receiveTime = Date.now();
        console.log('🎵🎵🎵 播放列表更新，接收时间：', receiveTime)
        console.log('list.type =', list.type)
        switch (list.type) {
          case PlayListOperationType.PREPEND:
            // 前置追加列表项
            console.log('list.playList.count =', list.playList?.length)
            setPlayList(prevList => {
              console.log('currentPlayList in update =', prevList?.playList?.length)
              return {
                type: list.type,
                playList: [
                  ...(list.playList || []),
                  ...(prevList?.playList || [])
                ]
              }
            })
            break;
          case PlayListOperationType.APPEND:
            // 后置追加列表项
            setPlayList(prevList => ({
              type: list.type,
              playList: [
                ...(prevList?.playList || []),
                ...(list.playList || [])
              ]
            }))
            break;
          case PlayListOperationType.REPLACE:
            setPlayList(list)
            break;
        }
        const saveTime = Date.now();
        console.log('🎵🎵🎵 播放列表保存完成，耗时：', saveTime - receiveTime, 'ms')
      }
    )

    return () => {
      playListChangeListener.remove()
    }
  }, []);

  return <>{children}</>;
};

const AppPage: React.FC<PropsWithChildren<Props>> = ({
  onSetSafeAreaContainerStyle,
  statusBarStyleReverse,
  nativeInfo,
  children,
  withoutStatusBarSetting,
  withoutFullScreenSetting,
}) => {
  console.log('nativeInfo', nativeInfo)
  // rnEnv.setEnv(nativeInfo.initData.env.envType)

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

  const { updateUserTabDetail } = useTabs()
  const { setUserParam, userData, refreshToken, schemeParam } = useRequestStore()

  const getUserLoginStatus = async () => {
    try {
      // const res: AccountGetUserInfoData = await NativeAccount.getUserInfo()
      // vxsvr0TMHplasK7D/lAJUA==   tjGErj+AVjhvaO8AqX7Gog==
      const { mobile = '' } = schemeParam || {}
      const { data: tokenRes } = await getTokenByMobileHB({ mobile: mobile })
      const formatUserInfo = {
        uid: tokenRes.xm_user_info.id,
        imgUrl: tokenRes.xm_user_info.avatar_url,
        nickName: tokenRes.xm_user_info.nickname,
        phone: '',
        isLogin: true,
        isVip: tokenRes.xm_user_info.is_vip,
        isChildVip: tokenRes.xm_user_info.is_vip,
        isMasterClassVip: tokenRes.xm_user_info.is_vip,
        vipExpireTime: tokenRes.xm_user_info.vip_expired_at,
        childVipExpireTime: tokenRes.xm_user_info.vip_expired_at,
        masterClassVipExpireTime: tokenRes.xm_user_info.vip_expired_at,
      } as AccountGetUserInfoData

      setLoginStatus(
        formatUserInfo.isLogin ? UserLoginStatus.login : UserLoginStatus.notLogin,
      )
      setUserInfo(formatUserInfo)

      // 请求公共参数保存到缓存
      const userParam = { uid: tokenRes.xm_user_info.id, access_token: tokenRes.access_token, refresh_token: tokenRes.refresh_token, access_expired_at: Date.now() + Number(tokenRes.expires_in) * 1000 } as userParamInterface
      setUserParam(userParam)

    } catch (err) {
      console.log(err)
      setLoginStatus(UserLoginStatus.notLogin)
    }
  }

  // const getPlayBarHeight = async () => {
  //   try {
  //     const res = await NativeActivityConfig.getPlayBarHeight()
  //     console.log('🌭🌭🌭getPlayBarHeight', res)
  //     setPlayBarHeight(res)
  //   } catch (error) {
  //     console.log('getPlayBarHeight', error)
  //   }
  // }

  // 主动发送token给原生端
  useEffect(() => {
    if (userData) {
      NativeAccount.sendLoginInfoToNative(userData.access_token, userData.refresh_token, safetyToString(userData.uid)).then((res) => {
        console.log('sendLoginInfoToNativeSuccess', res);
      })
    }
  }, [userData])


  useEffect(() => {
    // setAndroidFullScreen(isAndroid && !withoutFullScreenSetting)
    // isAndroid &&
    //   !withoutStatusBarSetting &&
    //   setAndroidStatusBar(nativeInfo.isDarkMode ? false : true)
    console.log('entry AppPage')
    if (schemeParam) {
      getUserLoginStatus()
    }
    // getPlayBarHeight()
  }, [schemeParam])

  // 十分钟刷新一次token
  useEffect(() => {
    const timer = setInterval(() => {
      refreshToken()
    }, 600000);
    return () => clearInterval(timer);
  }, []);

  // 更新用户信息、我的订阅、播放记录
  const handleUserInfoUpdated = async () => {
    try {
      // const res: AccountGetUserInfoData = await NativeAccount.getUserInfo()
      const reponse = await getUserInfo()
      const res = reponse.data
      console.log('🍒🍒🍒🍒handleUserInfoUpdated', res)
      const formatUserInfo = {
        uid: res.xm_user_info.id,
        imgUrl: res.xm_user_info.avatar_url,
        nickName: res.xm_user_info.nickname,
        phone: '',
        isLogin: true,
        isVip: res.xm_user_info.is_vip,
        isChildVip: res.xm_user_info.is_vip,
        isMasterClassVip: res.xm_user_info.is_vip,
        vipExpireTime: res.xm_user_info.vip_expired_at,
        childVipExpireTime: res.xm_user_info.vip_expired_at,
        masterClassVipExpireTime: res.xm_user_info.vip_expired_at,
      } as AccountGetUserInfoData
      setUserInfo(formatUserInfo)
      setLoginStatus(
        formatUserInfo.isLogin ? UserLoginStatus.login : UserLoginStatus.notLogin,
      )

      updateUserTabDetail()
    } catch (err) { }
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
    const subscription = GlobalEventEmitter.addListener('CONFIG_UI_MODE_CHANGED', (isDarkMode: boolean) => {
      setIsDarkMode(isDarkMode)
    })

    const handleThemeChange = async () => {
      let isDarkModeFromNative = Appearance.getColorScheme() === 'dark'
      try {
        isDarkModeFromNative = await NativeXMDarkMode.isDarkMode()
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
      subscription.remove()
    }
  }, [])

  useEffect(() => {
    // 监听显示事件
    const showListener = DeviceEventEmitter.addListener('showAgentDialog', handleShowAgent);
    // 监听隐藏事件
    const hideListener = DeviceEventEmitter.addListener('hideAgentDialog', () => {
      setShowAgent({ visible: false });
    });
    // 进入购买vip页面（定时更新用户信息）
    const updateUserListener = DeviceEventEmitter.addListener('onUserInfoUpdated2', () => {
      handleUserInfoUpdated()
    });
    return () => {
      showListener.remove();
      hideListener.remove();
      updateUserListener.remove();
    };
  }, [handleShowAgent]);

  const userInfoContextValue = useMemo(
    () => ({ loginStatus, detailInfo: userInfo }),
    [loginStatus, userInfo],
  )

  const [statusBarStyleForDark, statusBarStyleForLight] = statusBarStyleConfig

  if (!userInfo) {
    return null
  }

  return (
    <OnJumpToPageChangedProvider>
      <NativeInfoContext.Provider value={nativeInfo}>
        <SafeAreaProvider
          initialMetrics={initialWindowMetrics}
          style={[
            { marginTop: xmCarUIEle(-15) },
            typeof onSetSafeAreaContainerStyle === 'function'
              ? onSetSafeAreaContainerStyle({ isDarkMode })
              : null
          ]}>
          <PlayBarHeightContext.Provider value={playBarHeight}>
            <MediaMetadataProvider>
              <MediaPlaybackStatusProvider>
                <PlayStatusProvider>
                  <PlayListProvider>
                    <PlayStatusManager>
                      <PlayListManager>
                        <PlayProgressProvider>
                          <PlayerPageInfoProvider>
                            <PlayListRefreshProvider>
                              <UserInfoContext.Provider value={userInfoContextValue}>
                                <DarkModeContext.Provider value={isDarkMode}>
                                  <RNImageProvider>
                                    <ThemeContext.Provider value={isDarkMode ? themes.dark : themes.light}>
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
                                  </RNImageProvider>
                                </DarkModeContext.Provider>
                              </UserInfoContext.Provider>
                            </PlayListRefreshProvider>
                          </PlayerPageInfoProvider>
                        </PlayProgressProvider>
                      </PlayListManager>
                    </PlayStatusManager>
                  </PlayListProvider>
                </PlayStatusProvider>
              </MediaPlaybackStatusProvider>
            </MediaMetadataProvider>

          </PlayBarHeightContext.Provider>
        </SafeAreaProvider>
      </NativeInfoContext.Provider>
    </OnJumpToPageChangedProvider>)
}

export default React.memo(AppPage, isEqual)
