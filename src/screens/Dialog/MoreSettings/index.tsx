import React, { memo, useState, useCallback, useEffect, useRef, useContext } from 'react'
import { View, StyleSheet, Modal, Switch, NativeModules, Image, DeviceEventEmitter, Text, ScrollView, TouchableWithoutFeedback, TouchableOpacity } from 'react-native'
import { xmCarUIEle, xmCarUIFont, xmCarUIShortFont, xmCarUIShortSpace } from '../../../utils/bigScreen'
import MoreSettingsManager from './MoreSettingsManager'
import SkipSettingsManager from '../SkipSetting/SkipSettingsManager'
import { SkipSettings } from '../SkipSetting/types'
import { useContainerSize } from '../../../context/ContainerSizeContext'
import { ThemeContext } from '../../../context/themeContext'
import DarkModeContext from '../../../context/darkModeContext'
import ImageLoader from '../../../utils/imageLoader'
import GlobalText from '../../../components/GlobalText'
import { useAISubtitle } from '../../../context/AISubtitleContext'
import NativeAlbumConfig from '../../../specs/NativeAlbumConfig'
import { useMediaMetadata } from '../../../context/MediaMetadataContext'
import SwitchToggle from 'react-native-switch-toggle'
import IconFont from '../../../components/IconFont'
import { IconMap } from '../../../constants/iconMap'

const MoreSettingsDialog = () => {
  const [visible, setVisible] = useState(false)
  const [skipTailEnabled, setSkipTailEnabled] = useState(false)
  const { isEnabled: aiSubtitleEnabled, setEnabled: setAiSubtitleEnabled } = useAISubtitle()
  const [skipMethod, setSkipMethod] = useState('')
  const skipSettingsRef = useRef<SkipSettings | null>(null)
  const { metadata } = useMediaMetadata()
  const { layoutOrientation } = useContainerSize()
  const isDarkMode = useContext(DarkModeContext)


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
      const skipConfig = await NativeAlbumConfig.getSkipConfig()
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
      // const isSupport = await NativeModules.AlbumConfig.isSupportAISubtitle()
      // setAiSubtitleSupport(isSupport)

      const enable = await NativeAlbumConfig.getAISubtitleEnable()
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
    //这里会请求两次
  }, [visible])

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
            await NativeAlbumConfig.setSkipConfig(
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
        await NativeAlbumConfig.setSkipConfig(0, 0)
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
    NativeAlbumConfig.setAISubtitleEnable(value)
  }, [setAiSubtitleEnabled])


  const handleAlbumPagePress = useCallback(() => {
    console.log('handleAlbumPagePress', "跳转专辑详情页")
    DeviceEventEmitter.emit("jump", { page: "AlbumDetailPage" })
    handleClose()
  }, [])

  const handleAnnouncerPagePress = useCallback(() => {
    console.log('handleSpecialPress', "关闭弹窗")
    DeviceEventEmitter.emit("jump", { page: "AnnouncerAlbumPage" })
    handleClose()
  }, [])

  const isPortrait = layoutOrientation === 1
  console.log('🎨🎨🎨 布局方向', layoutOrientation)

  const themeContext = useContext(ThemeContext)
  if (!themeContext) {
    return null
  }
  const itemHeight = isPortrait ? xmCarUIEle(112) : xmCarUIShortSpace(112)
  // 动态设置项样式
  const dynamicSettingItemStyle = {
    paddingVertical: isPortrait ? xmCarUIShortSpace(36) : xmCarUIEle(36),
    borderRadius: isPortrait ? xmCarUIShortSpace(8) : xmCarUIEle(8),
    paddingHorizontal: isPortrait ? xmCarUIShortSpace(40) : xmCarUIEle(40),
    marginBottom: isPortrait ? xmCarUIShortSpace(16) : xmCarUIEle(16)
  }
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade">
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={[
          styles.container,
          {
            backgroundColor: isDarkMode ? 'rgba(19, 19, 19, 0.8)' : 'rgba(231, 234, 240, 0.8)'
          }
        ]}>
          <TouchableWithoutFeedback>
            <View style={[
              styles.content, 
              {
                width: isPortrait ? xmCarUIShortSpace(856) : xmCarUIEle(1200),
                height: isPortrait ? xmCarUIEle(800) : xmCarUIShortSpace(800),
                backgroundColor: themeContext.dialog_content_bg_color,
                borderRadius: xmCarUIShortSpace(16),
                paddingHorizontal: isPortrait ? xmCarUIShortSpace(20) : xmCarUIEle(20),
                paddingTop: isPortrait ? xmCarUIEle(20) : xmCarUIShortSpace(20)
              }
            ]}>
              <View style={styles.header}>
                <TouchableWithoutFeedback onPress={handleClose} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                  <View style={{  paddingLeft: isPortrait ? xmCarUIShortSpace(8) :xmCarUIEle(8), paddingTop: isPortrait ? xmCarUIEle(12) : xmCarUIShortSpace(12)}}>
                    <Image style={{ width: xmCarUIShortSpace(48), height: xmCarUIShortSpace(48) }} source={ImageLoader.loadImage('icon_dialog_close')} />
                  </View>
                </TouchableWithoutFeedback>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: isPortrait ? xmCarUIEle(12) : xmCarUIShortSpace(12) }}>
                  <GlobalText style={[styles.title, { 
                    fontSize: isPortrait ? xmCarUIShortSpace(32) : xmCarUIFont(32),
                    color: themeContext.titleColor,
                    fontWeight: 'bold'
                  }]}>更多功能</GlobalText>
                </View>
                <View style={{ width: xmCarUIEle(40)}} />
              </View>
              <ScrollView
                style={[{ marginHorizontal: isPortrait ? xmCarUIShortSpace(68) : xmCarUIEle(240),marginTop: isPortrait ? xmCarUIEle(11) : xmCarUIShortSpace(1)}]}
                onStartShouldSetResponder={() => false}
                onMoveShouldSetResponder={() => false}
                showsVerticalScrollIndicator={false}
              >
                {/* 跳过片尾和跳过方式 */}
                <View style={[styles.settingItem, dynamicSettingItemStyle, { paddingVertical: 0, flexDirection: 'column', backgroundColor: themeContext.dialog_setting_item_color, }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingVertical: xmCarUIEle(36) }}>
                    <GlobalText style={[styles.settingLabel, { color: themeContext.listColor }]}>跳过头尾</GlobalText>
                    <TouchableOpacity 
                      activeOpacity={1} 
                      onPress={() => handleSkipTailSwitchChange(!skipTailEnabled)}
                      // style={{ padding: 10 }}
                    >
                      <SwitchToggle
                        switchOn={skipTailEnabled}
                        onPress={() => handleSkipTailSwitchChange(!skipTailEnabled)}
                        circleColorOff="#FFFFFF"
                        circleColorOn="#FFFFFF"
                        backgroundColorOn="#FF5100"
                        backgroundColorOff={themeContext.agent_dialog_recommendText_bg_color}
                        containerStyle={{
                          width: isPortrait ? xmCarUIShortSpace(68) : xmCarUIEle(68),
                          height: isPortrait ? xmCarUIEle(40) : xmCarUIShortSpace(40),
                          borderRadius: isPortrait ? xmCarUIEle(20) : xmCarUIShortSpace(20),
                        }}
                        circleStyle={{
                          width: isPortrait ? xmCarUIEle(40) : xmCarUIShortSpace(40),
                          height: isPortrait ? xmCarUIEle(40) : xmCarUIShortSpace(40),
                          borderRadius: isPortrait ? xmCarUIEle(20) : xmCarUIShortSpace(20),
                          marginLeft: isPortrait ? xmCarUIEle(-8) : xmCarUIShortSpace(-8),
                        }}
                      />
                    </TouchableOpacity>
                  </View>

                  {skipTailEnabled && (
                    <TouchableOpacity
                      onPress={handleSkipMethodPress}
                      activeOpacity={0.7}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: "space-between", alignItems: 'center', width: '100%', paddingVertical: xmCarUIEle(36)}}>
                        <GlobalText style={[styles.settingLabel, { color: themeContext.listColor,    flex: 1,
    flexShrink: 1, }]}>跳过方式</GlobalText>
                        <View style={styles.settingRight}>
                          <GlobalText style={[styles.settingValue,{fontSize: isPortrait ? xmCarUIFont(28) : xmCarUIShortFont(28), color: '#ACACAF', textAlignVertical: 'center'}]}>{skipMethod}</GlobalText>
                          <IconFont 
                            iconName={IconMap.icon_right} 
                            style={[styles.arrow,{color: '#ACACAF'}]}
                            />
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}
                </View>

                {/* AI文稿 */}
                  <View style={[styles.settingItem, dynamicSettingItemStyle, { backgroundColor: themeContext.dialog_setting_item_color,height: itemHeight }]}>
                    <View style={{ width: '50%',height: '100%', flexDirection: 'column', justifyContent: 'center' }}>
                      <GlobalText style={[styles.settingLabel, { color: themeContext.listColor }]}>AI文稿</GlobalText>
                      {!metadata.album_bundle?.has_doc && (
                        <GlobalText style={{
                          marginTop: xmCarUIEle(8),
                          fontSize: xmCarUIFont(24),
                          lineHeight: xmCarUIFont(32),
                          color: '#999999',
                          fontWeight: '500',
                          // flex: 1,
                          // flexShrink: 1,
                        }}>当前声音无AI文稿</GlobalText>
                      )}
                    </View>
                    <TouchableOpacity 
                      activeOpacity={1}
                      onPress={() => metadata.album_bundle?.has_doc && handleAiSubtitleSwitchChange(!aiSubtitleEnabled)}
                      // style={{ padding: 10 }}
                      disabled={!metadata.album_bundle?.has_doc}
                    >
                      <SwitchToggle
                        switchOn={aiSubtitleEnabled}
                        onPress={() => metadata.album_bundle?.has_doc && handleAiSubtitleSwitchChange(!aiSubtitleEnabled)}
                        circleColorOff="#FFFFFF"
                        circleColorOn="#FFFFFF"
                        backgroundColorOn="#FF5100"
                        backgroundColorOff={themeContext.agent_dialog_recommendText_bg_color}
                        containerStyle={{
                          width: isPortrait ? xmCarUIShortSpace(68) : xmCarUIEle(68),
                          height: isPortrait ? xmCarUIEle(40) : xmCarUIShortSpace(40),
                          borderRadius: isPortrait ? xmCarUIEle(20) : xmCarUIShortSpace(20),
                          // opacity: !metadata.album_bundle?.has_doc ? 0.3 : 1,
                        }}
                        circleStyle={{
                          width: isPortrait ? xmCarUIEle(40) : xmCarUIShortSpace(40),
                          height: isPortrait ? xmCarUIEle(40) : xmCarUIShortSpace(40),
                          borderRadius: isPortrait ? xmCarUIEle(20) : xmCarUIShortSpace(20),
                          marginLeft: isPortrait ? xmCarUIEle(-8) : xmCarUIShortSpace(-8),
                        }}
                      />
                    </TouchableOpacity>
                  </View>

                {/* 专辑链接 */}
                <TouchableOpacity
                  onPress={handleAlbumPagePress}
                  activeOpacity={0.7}
                >
                  <View style={[styles.settingItem, dynamicSettingItemStyle, { backgroundColor: themeContext.dialog_setting_item_color,height: itemHeight }]}>
                    <GlobalText style={[styles.settingLabel, { color: themeContext.listColor,width: '80%' }]} numberOfLines={1} ellipsizeMode="tail">专辑：{metadata.album_bundle?.album_name}</GlobalText>
                    {/* <GlobalText style={styles.arrow}>›</GlobalText> */}
                    <IconFont 
                      iconName={IconMap.icon_right} 
                      style={[styles.arrow,{color: isDarkMode ? '#ACACAF' : '#AAAAAA'}]}
                      />
                  </View>
                </TouchableOpacity>

                {/* 主播链接 */}
                <TouchableOpacity
                  onPress={handleAnnouncerPagePress}
                  activeOpacity={0.7}
                >
                  <View style={[styles.settingItem, dynamicSettingItemStyle, { backgroundColor: themeContext.dialog_setting_item_color ,height: itemHeight}]}>
                    <GlobalText style={[styles.settingLabel, { color: themeContext.listColor }]} numberOfLines={1} ellipsizeMode="tail">主播：{metadata.artist}</GlobalText>
                    <IconFont 
                      iconName={IconMap.icon_right} 
                      style={[styles.arrow,{color: isDarkMode ? '#ACACAF' : '#AAAAAA'}]}
                      />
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
    // elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: xmCarUIEle(20),
  },
  title: {
    textAlign: 'center',
  },

  closeIcon: {
    fontSize: xmCarUIFont(32),
    color: '#999999',
  },
  // settingsList: {
  //   marginBottom: xmCarUIEle(64),
    
  // },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: xmCarUIFont(28),
    lineHeight: xmCarUIFont(40),
    color: '#444444',
    fontWeight: 'bold',
    marginRight: xmCarUIEle(16),
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    color: '#999999',
    marginRight: xmCarUIEle(8),
  },
  arrow: {
    fontSize: xmCarUIFont(34),
    color: '#999999',
  },
})

export default memo(MoreSettingsDialog) 