import React, { memo, useState, useCallback, useEffect, useRef, useContext } from 'react'
import { View, StyleSheet, Modal, Switch, NativeModules, Image, DeviceEventEmitter, Text, ScrollView, TouchableWithoutFeedback, TouchableOpacity } from 'react-native'
import { xmCarUIEle, xmCarUIFont } from '../../../utils/bigScreen'
import MoreSettingsManager from './MoreSettingsManager'
import SkipSettingsManager from '../SkipSetting/SkipSettingsManager'
import { SkipSettings } from '../SkipSetting/types'
import { useContainerSize } from '../../../context/ContainerSizeContext'
import { ThemeContext } from '../../../context/themeContext'
import DarkModeContext from '../../../context/darkModeContext'
import ImageLoader from '../../../utils/imageLoader'
import GlobalText from '../../../components/GlobalText'
import { useAISubtitle } from '../../../context/AISubtitleContext'

interface AlbumInfo {
  title: string
  id: number
  announcerId: string
  announcerName: string
}

const MoreSettingsDialog = () => {
  const [visible, setVisible] = useState(false)
  const [skipTailEnabled, setSkipTailEnabled] = useState(false)
  const [aiSubtitleSupport, setAiSubtitleSupport] = useState(true)
  const { isEnabled: aiSubtitleEnabled, setEnabled: setAiSubtitleEnabled } = useAISubtitle()
  const [skipMethod, setSkipMethod] = useState('')
  const skipSettingsRef = useRef<SkipSettings | null>(null)
  const albumInfoRef = useRef<AlbumInfo | null>(null)
  const { layoutOrientation } = useContainerSize()


  useEffect(() => {
    const handleChange = ({ visible }: { visible: boolean }) => {
      setVisible(visible)
    }

    MoreSettingsManager.on('change', handleChange)
    // 监听跳过设置变更
    SkipSettingsManager.addSettingsChangedListener((settings) => {
      skipSettingsRef.current = settings
      console.log('skipSettingsRef.current', skipSettingsRef.current)

      if ((settings.recommendIntro !== 0 || settings.recommendOutro !== 0)
        && (settings.initIntro === settings.recommendIntro && settings.initOutro === settings.recommendOutro)) {
        setSkipMethod("已定位到建议位置")
      } else {
        setSkipMethod("点击设置定位位置")
      }

    })

    return () => {
      MoreSettingsManager.removeListener('change', handleChange)
      SkipSettingsManager.removeChangedListener()
    }
  }, [])

  const handleClose = useCallback(() => {
    MoreSettingsManager.hide()
  }, [])

  const handleSkipMethodPress = useCallback(() => {
    // 打开跳过设置弹窗
    SkipSettingsManager.show({
      initIntro: skipSettingsRef.current?.initIntro || 0,
      initOutro: skipSettingsRef.current?.initOutro || 0,
      recommendIntro: skipSettingsRef.current?.recommendIntro || 0,
      recommendOutro: skipSettingsRef.current?.recommendOutro || 0
    })
  }, [skipSettingsRef])

  // 获取跳过片头片尾配置
  const getSkipEnable = async () => {
    try {
      const skipConfig = await NativeModules.AlbumConfig.getSkipConfig()
      let skipConfigObj
      try {
        skipConfigObj = typeof skipConfig === 'string' ? JSON.parse(skipConfig) : skipConfig
      } catch (parseError) {
        console.error('JSON解析错误:', parseError)
        return
      }
      skipSettingsRef.current = skipConfigObj
      console.log('解析后的配置对象:', skipConfigObj)
      if (skipConfigObj &&
        (skipConfigObj.initIntro !== 0 ||
          skipConfigObj.initOutro !== 0)) {
        setSkipTailEnabled(true)
        if (skipConfigObj.initIntro === skipConfigObj.recommendIntro && skipConfigObj.initOutro === skipConfigObj.recommendOutro) {
          setSkipMethod("已定位到建议位置")
        } else {
          setSkipMethod("点击设置定位位置")
        }
      } else {
        setSkipTailEnabled(false)
      }
    } catch (error) {
      console.log('getSkipEnable', error)
    }
  }

  // 获取 AI 文稿信息
  const getAiSubtitleInfo = async () => {
    try {
      const isSupport = await NativeModules.AlbumConfig.isSupportAISubtitle()
      setAiSubtitleSupport(isSupport)

      const enable = await NativeModules.AlbumConfig.getAISubtitleEnable()
      setAiSubtitleEnabled(enable)

    } catch (error) {
      console.log('getAiSubtitleEnabled', error)
    }
  }

  // 页面初始化跳过片头片尾配置读取
  //  AI文稿是否支持
  // 专辑信息
  useEffect(() => {
    getSkipEnable()
    getAiSubtitleInfo()
    getAlbumInfo()
    //这里会请求两次
  }, [visible])


  const getAlbumInfo = async () => {
    const albumInfo = await NativeModules.AlbumConfig.getAlbumInfo()
    if (albumInfo) {
      console.log('albumInfo', albumInfo)
      albumInfoRef.current = albumInfo
    } else {
      console.log('PlayerPage albumInfo is null');
    }
  }

  const setSkipConfig = async (value: boolean) => {
    try {
      console.log('setSkipConfig', value ? "打开跳过片头片尾设置" : "关闭跳过片头片尾设置")
      if (value) {
        if (skipSettingsRef.current &&
          skipSettingsRef.current?.initIntro === 0 &&
          skipSettingsRef.current?.initOutro === 0 &&
          (skipSettingsRef.current?.recommendIntro !== 0 || skipSettingsRef.current?.recommendOutro !== 0)) {
          setSkipMethod("已定位到建议位置")
          if (skipSettingsRef.current) {
            skipSettingsRef.current.initIntro = skipSettingsRef.current.recommendIntro
            skipSettingsRef.current.initOutro = skipSettingsRef.current.recommendOutro
            await NativeModules.AlbumConfig.setSkipConfig(
              skipSettingsRef.current.recommendIntro,
              skipSettingsRef.current.recommendOutro
            )
          } else {
            console.log('error :skipSettingsRef.current() ', skipSettingsRef.current)
          }
        } else {
          setSkipMethod("点击设置定位位置")
        }
      } else {
        if (skipSettingsRef.current) {
          skipSettingsRef.current.initIntro = 0
          skipSettingsRef.current.initOutro = 0
        }
        await NativeModules.AlbumConfig.setSkipConfig(0, 0)
      }
    } catch (error) {
      console.error('setSkipConfig错误:', error)
    }
  }

  //修改跳过片尾开关状态
  const handleSkipTailSwitchChange = useCallback((value: boolean) => {
    setSkipTailEnabled(value)
    setSkipConfig(value)
  }, [])

  //修改AI字幕开关状态
  const handleAiSubtitleSwitchChange = useCallback((value: boolean) => {
    setAiSubtitleEnabled(value)
    // 发送AI字幕开关状态变更事件
    NativeModules.AlbumConfig.setAISubtitleEnable(value)
  }, [setAiSubtitleEnabled])


  const handleAlbumPagePress = useCallback(() => {
    console.log('handleAlbumPagePress', "跳转专辑详情页")
    DeviceEventEmitter.emit("jump", { page: "AlbumDetailPage" })
    handleClose()
  }, [albumInfoRef.current])

  const handleAnnouncerPagePress = useCallback(() => {
    console.log('handleSpecialPress', "关闭弹窗")
    DeviceEventEmitter.emit("jump", { page: "AnnouncerAlbumPage" })
    handleClose()
  }, [albumInfoRef.current])

  const isPortrait = layoutOrientation === 1
  console.log('🎨🎨🎨 布局方向', layoutOrientation)

  const themeContext = useContext(ThemeContext)
  console.log('🎨🎨🎨 主题', themeContext)

  const isDarkMode = useContext(DarkModeContext)
  console.log('🎨🎨🎨 深浅色', isDarkMode)

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade">
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={[styles.container, { backgroundColor: themeContext.dialog_mask_color }]}>
          <TouchableWithoutFeedback>
            <View style={[styles.content, isPortrait ? { width: '80%', height: '50%' } : { width: '60%', height: '70%' }, { backgroundColor: themeContext.dialog_content_bg_color }]}>
              <View style={styles.header}>
                <TouchableWithoutFeedback onPress={handleClose}>
                  <View style={styles.closeButton}>
                    <Image style={{ width: xmCarUIEle(40), height: xmCarUIEle(40) }} source={ImageLoader.loadImage('icon_dialog_close')} />
                  </View>
                </TouchableWithoutFeedback>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                  <GlobalText style={[styles.title, { color: themeContext.titleColor }]}>更多功能</GlobalText>
                </View>
                <View style={{ width: xmCarUIEle(40) }} />
              </View>
              <ScrollView
                style={[styles.settingsList, { marginHorizontal: isPortrait ? xmCarUIEle(68) : xmCarUIEle(240) }]}
                onStartShouldSetResponder={() => false}
                onMoveShouldSetResponder={() => false}
                showsVerticalScrollIndicator={false}
              >
                {/* 跳过片尾和跳过方式 */}
                <View style={[styles.settingItem, { flexDirection: 'column', paddingVertical: xmCarUIEle(0) }, { backgroundColor: themeContext.dialog_setting_item_color }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingVertical: xmCarUIEle(36) }}>
                    <GlobalText style={[styles.settingLabel, { color: themeContext.listColor }]}>跳过片尾</GlobalText>
                    <Switch
                      value={skipTailEnabled}
                      onValueChange={handleSkipTailSwitchChange}
                      trackColor={{ false: '#EEEEEE', true: '#FF5100' }}
                      thumbColor={'#FFFFFF'}
                      accessibilityLabel="跳过片尾"
                    />
                  </View>

                  {skipTailEnabled && (
                    <TouchableOpacity
                      onPress={handleSkipMethodPress}
                      activeOpacity={0.7}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: "space-between", alignItems: 'center', width: '100%', paddingVertical: xmCarUIEle(36) }}>
                        <GlobalText style={[styles.settingLabel, { color: themeContext.listColor }]}>跳过方式</GlobalText>
                        <View style={styles.settingRight}>
                          <GlobalText style={styles.settingValue}>{skipMethod}</GlobalText>
                          <GlobalText style={styles.arrow}>›</GlobalText>
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}
                </View>

                {/* AI文稿 */}
                <TouchableOpacity>
                  <View style={[styles.settingItem, { backgroundColor: themeContext.dialog_setting_item_color }]}>
                    <View style={{ width: '50%' }}>
                      <GlobalText style={[styles.settingLabel, { color: themeContext.listColor }]}>AI文稿</GlobalText>
                      {!aiSubtitleSupport && (
                        <GlobalText style={{
                          marginTop: xmCarUIEle(8),
                          fontSize: xmCarUIFont(24),
                          color: '#999999',
                          fontWeight: '500'
                        }}>当前声音无AI文稿</GlobalText>
                      )}
                    </View>
                    <Switch
                      disabled={!aiSubtitleSupport}
                      value={aiSubtitleEnabled}
                      onValueChange={handleAiSubtitleSwitchChange}
                      trackColor={{ false: '#EBEDF0', true: '#FF5100' }}
                      thumbColor={'#FFFFFF'}
                      accessibilityLabel="AI文稿"
                      style={{ opacity: !aiSubtitleSupport ? 0.3 : 1 }}
                    />
                  </View>
                </TouchableOpacity>

                {/* 专辑链接 */}
                <TouchableOpacity
                  onPress={handleAlbumPagePress}
                  activeOpacity={0.7}
                >
                  <View style={[styles.settingItem, { backgroundColor: themeContext.dialog_setting_item_color }]}>
                    <GlobalText style={[styles.settingLabel, { color: themeContext.listColor }]} numberOfLines={1} ellipsizeMode="tail">专辑：{albumInfoRef.current?.title}</GlobalText>
                    <GlobalText style={styles.arrow}>›</GlobalText>
                  </View>
                </TouchableOpacity>

                {/* 主播链接 */}
                <TouchableOpacity
                  onPress={handleAnnouncerPagePress}
                  activeOpacity={0.7}
                >
                  <View style={[styles.settingItem, { backgroundColor: themeContext.dialog_setting_item_color }]}>
                    <GlobalText style={[styles.settingLabel, { color: themeContext.listColor }]} numberOfLines={1} ellipsizeMode="tail">主播：{albumInfoRef.current?.announcerName}</GlobalText>
                    <GlobalText style={styles.arrow}>›</GlobalText>
                  </View>
                </TouchableOpacity>

              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#F7F9FC',
    borderRadius: xmCarUIEle(16),
    padding: xmCarUIEle(20),
    shadowColor: '#1a000000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: xmCarUIEle(20),
  },
  title: {
    fontSize: xmCarUIFont(32),
    fontWeight: 'bold',
    color: '#131313',
    textAlign: 'center',
    fontFamily: 'PingFangSC-Medium',
  },
  closeButton: {
    padding: xmCarUIEle(8),
    left: 0,
  },
  closeIcon: {
    fontSize: xmCarUIFont(32),
    color: '#999999',
  },
  settingsList: {
    marginBottom: xmCarUIEle(64),
    marginTop: xmCarUIEle(51),
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: xmCarUIEle(36),
    borderRadius: xmCarUIEle(8),
    paddingHorizontal: xmCarUIEle(40),
    marginBottom: xmCarUIEle(16)
  },
  settingLabel: {
    fontSize: xmCarUIFont(28),
    color: '#444444',
    fontWeight: '500',
    marginRight: xmCarUIEle(16),
    flex: 1,
    flexShrink: 1,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    fontSize: xmCarUIFont(24),
    color: '#999999',
    marginRight: xmCarUIEle(8),
  },
  arrow: {
    fontSize: xmCarUIFont(24),
    color: '#999999',
  },
})

export default memo(MoreSettingsDialog) 