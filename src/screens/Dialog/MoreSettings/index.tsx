import React, { memo, useState, useCallback, useEffect, useRef, useContext } from 'react'
import { View, Text, StyleSheet, Modal, Switch, NativeModules, Image, EventEmitter } from 'react-native'
import { Touch } from '@xmly/rn-components'
import { xmCarUIEle, xmCarUIFont } from '../../../utils/bigScreen'
import MoreSettingsManager from './MoreSettingsManager'
import SkipSettingsManager from '../SkipSetting/SkipSettingsManager'
import { SkipSettings } from '../SkipSetting/types'
import { useContainerSize } from '../../../context/ContainerSizeContext'
import { ThemeContext } from '../../../context/themeContext'
import themes from '../../../theme'

const MoreSettingsDialog = () => {
  const [visible, setVisible] = useState(false)
  const [skipTailEnabled, setSkipTailEnabled] = useState(false)
  const [aiSubtitleSupport, setAiSubtitleSupport] = useState(true)
  const [aiSubtitleEnabled, setAiSubtitleEnabled] = useState(true)
  const [skipMethod, setSkipMethod] = useState('')
  const skipSettingsRef = useRef<SkipSettings | null>(null)
  const { layoutOrientation } = useContainerSize();


  useEffect(() => {
    const handleChange = ({ visible }: { visible: boolean }) => {
      setVisible(visible)
    }

    MoreSettingsManager.on('change', handleChange)
    // 监听跳过设置变更
    SkipSettingsManager.addSettingsChangedListener((settings) => {
      skipSettingsRef.current = settings
      console.log('skipSettingsRef.current', skipSettingsRef.current)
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
  }, [])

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
    NativeModules.AlbumConfig.setAiSubtitleConfig(value)
    MoreSettingsManager.emit('aiSubtitleChange', value)
  }, [])


  const handleAlbumPagePress = useCallback(() => {
    console.log('handleSpecialPress', "关闭弹窗")
    handleClose()

  }, [])

  const handleAnnouncerPagePress = useCallback(() => {
    console.log('handleSpecialPress', "关闭弹窗")
    handleClose()

  }, [])

  const isPortrait = layoutOrientation === 1
  console.log('🎨🎨🎨 布局方向', layoutOrientation)

  const isDarkMode = useContext(ThemeContext)
  console.log('🎨🎨🎨 主题', isDarkMode)

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <Touch
        style={[styles.container, { backgroundColor: isDarkMode ? themes.dark.dialog_mask_color : themes.light.dialog_mask_color }]}
        activeOpacity={1}
        onPress={handleClose}
      >
        <Touch
          style={[styles.content, isPortrait ? { width: '80%', height: '40%' } : { width: '60%', height: '70%' }, { backgroundColor: isDarkMode ? themes.dark.dialog_content_bg_color : themes.light.dialog_content_bg_color }]}
          activeOpacity={1}
          onPress={(e: any) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <Touch style={styles.closeButton} onPress={handleClose}>
              <Image style={{ width: xmCarUIEle(48), height: xmCarUIEle(48) }} source={require('../../../images/icon_dialog_close.webp')} />
            </Touch>
            <Text style={[styles.title, { color: isDarkMode ? themes.dark.titleColor : themes.light.titleColor }]}>更多功能</Text>
          </View>

          <View style={styles.settingsList}>
            {/* 跳过片尾和跳过方式 */}
            <View style={[styles.settingItem, { flexDirection: 'column', paddingVertical: xmCarUIEle(0) }, { backgroundColor: isDarkMode ? '#3B3B3C' : '#FFFFFF' }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingVertical: xmCarUIEle(36) }}>
                <Text style={[styles.settingLabel, { color: isDarkMode ? themes.dark.listColor : themes.light.listColor }]}>跳过片尾</Text>
                <Switch
                  value={skipTailEnabled}
                  onValueChange={handleSkipTailSwitchChange}
                  trackColor={{ false: '#EEEEEE', true: '#FF5100' }}
                  thumbColor={'#FFFFFF'}
                  accessibilityLabel="跳过片尾"
                />

              </View>

              {skipTailEnabled && (
                <Touch style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingVertical: xmCarUIEle(36) }} onPress={handleSkipMethodPress}>
                  <Text style={[styles.settingLabel, { color: isDarkMode ? themes.dark.listColor : themes.light.listColor }]}>跳过方式</Text>
                  <View style={styles.settingRight}>
                    <Text style={styles.settingValue}>{skipMethod}</Text>
                    <Text style={styles.arrow}>›</Text>
                  </View>
                </Touch>
              )}
            </View>

            {/* AI文稿 */}
            <View style={[styles.settingItem, { backgroundColor: isDarkMode ? '#3B3B3C' : '#FFFFFF' }]}>
              <View>
                <Text style={[styles.settingLabel, { color: isDarkMode ? themes.dark.listColor : themes.light.listColor }]}>AI文稿</Text>
                {!aiSubtitleSupport && (<Text style={{ fontSize: xmCarUIFont(24), color: '#999999', fontWeight: '500' }}>当前声音无AI文稿</Text>)}
              </View>
              <Switch
                value={aiSubtitleEnabled}
                onValueChange={handleAiSubtitleSwitchChange}
                trackColor={{ false: '#EBEDF0', true: '#FF5100' }}
                thumbColor={'#FFFFFF'}
                accessibilityLabel="AI文稿"
              />
            </View>

            {/* 专辑链接 */}
            <Touch style={[styles.settingItem, { backgroundColor: isDarkMode ? '#3B3B3C' : '#FFFFFF' }]} onPress={handleAlbumPagePress}>
              <Text style={[styles.settingLabel, { color: isDarkMode ? themes.dark.listColor : themes.light.listColor }]}>专辑：忽左忽右</Text>
              <Text style={styles.arrow}>›</Text>
            </Touch>

            {/* 主播链接 */}
            <Touch style={[styles.settingItem, { backgroundColor: isDarkMode ? '#3B3B3C' : '#FFFFFF' }]} onPress={handleAnnouncerPagePress}>
              <Text style={[styles.settingLabel, { color: isDarkMode ? themes.dark.listColor : themes.light.listColor }]}>主播：喜马读书君</Text>
              <Text style={styles.arrow}>›</Text>
            </Touch>
          </View>
        </Touch>
      </Touch>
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
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: xmCarUIEle(20),
    position: 'relative',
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
    position: 'absolute',
    left: 0,
  },
  closeIcon: {
    fontSize: xmCarUIFont(24),
    color: '#999999',
  },
  settingsList: {
    marginHorizontal: xmCarUIEle(240),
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
    fontWeight: '500'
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