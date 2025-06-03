import React, { memo, useState, useCallback, useEffect, useContext } from 'react'
import { View, StyleSheet, Modal, Image, NativeModules, Slider, TouchableWithoutFeedback } from 'react-native'
// import Slider from "react-native-slider"
import { Touch } from '@xmly/rn-components'
import { xmCarUIEle, xmCarUIFont } from '../../../utils/bigScreen'
import SkipSettingsManager from './SkipSettingsManager'
import { SkipSettings } from './types'
import { ThemeContext } from '../../../context/themeContext'
import CustomSlider from '../../../components/CustomSlider'
import { useContainerSize } from '../../../context/ContainerSizeContext'
import DarkModeContext from '../../../context/darkModeContext'
import ImageLoader from '../../../utils/imageLoader'
import GlobalText from '../../../components/GlobalText'
import NativeAlbumConfig from '../../../specs/NativeAlbumConfig'


const SkipSettingsDialog = () => {
  const theme = React.useContext(ThemeContext)
  const [visible, setVisible] = useState(false)
  const [recommendButtonVisible, setRecommendButtonVisible] = useState(false)
  const [settings, setSettings] = useState<SkipSettings>({
    initIntro: 0,
    initOutro: 0,
    recommendIntro: 0,
    recommendOutro: 0
  })
  const { layoutOrientation } = useContainerSize();

  console.log('settings', settings)

  useEffect(() => {
    SkipSettingsManager.addShowListener((settings: SkipSettings) => {
      setVisible(true)
      console.log('SkipSettingsManager.addShowListener', settings)
      setSettings(settings)
      setRecommendButtonVisible(settings.recommendIntro !== 0 || settings.recommendOutro !== 0)
    })

    SkipSettingsManager.addHideListener(() => {
      setVisible(false)
    })

    return () => {
      SkipSettingsManager.removeVisibleListeners()
    }
  }, [])

  const handleClose = useCallback(() => {
    console.log('handleClose')
    SkipSettingsManager.hide()
  }, [])

  const setSkipConfig = async () => {
    try {
      console.log('setSkipConfig', `设置跳过片头片尾 ${settings.initIntro} --- ${settings.initOutro}`)
      await NativeAlbumConfig.setSkipConfig(
        settings.initIntro,
        settings.initOutro
      )
    } catch (error) {
      console.error('setSkipConfig错误:', error)
    }
  }

  const handleSave = useCallback(() => {
    setSkipConfig()
    SkipSettingsManager.updateSettings(settings)
    SkipSettingsManager.hide()
  }, [settings])


  const handleResetToRecommended = useCallback(() => {
    console.log('🎨🎨🎨 重置到推荐位置', settings.recommendIntro, settings.recommendOutro)
    // 重置到推荐位置
    setSettings((prev) => ({
      ...prev,
      initIntro: settings.recommendIntro,
      initOutro: settings.recommendOutro
    }))
  }, [settings])

  const formatTime = (seconds: number) => {
    return `${seconds}s`
  }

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
      <TouchableWithoutFeedback
        onPress={handleClose}>
        <View style={styles.container}>
          <TouchableWithoutFeedback>
            <View style={[styles.content, isPortrait ? { width: '80%', height: xmCarUIEle(820) } : { width: '60%', height: '70%' }, { backgroundColor: themeContext.dialog_content_bg_color }]}>
              <View style={styles.header}>
                <Touch style={styles.backButton} onPress={handleClose}>
                  <Image style={{ width: xmCarUIEle(40), height: xmCarUIEle(40) }} source={
                    ImageLoader.loadImage('icon_dialog_back')} />
                </Touch>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                  <GlobalText style={[styles.title, { color: themeContext.titleColor }]}>跳过头尾</GlobalText>
                </View>
                <View style={{ width: xmCarUIEle(40) }} />
              </View>

              {recommendButtonVisible ? <Touch
                style={[styles.recommendButton, { backgroundColor: themeContext.dialog_content_bg_color }]}
                onPress={handleResetToRecommended}>
                <GlobalText style={[styles.recommendText, { color: themeContext.textColor, backgroundColor: themeContext.dialog_button_color }]}>定位到建议位置</GlobalText>
              </Touch> : <View />}

              <View style={[styles.sliderContainer, { paddingHorizontal: isPortrait ? xmCarUIEle(36) : xmCarUIEle(110) }]}>
                {/* 片头 */}
                <View style={styles.sliderSection}>
                  <GlobalText style={[styles.sliderLabel, { color: themeContext.titleColor }]}>跳过片头 ({formatTime(Math.floor(settings.initIntro / 1000 || 0))})</GlobalText>
                  <View style={{
                    width: '100%',
                    flexDirection: 'row',
                  }}>
                    <GlobalText style={[styles.timeText, { color: themeContext.titleColor }]}>0s</GlobalText>
                    <View style={{ flexDirection: 'column', flex: 1, alignItems: 'flex-start' }}>
                      <View style={{ width: '100%', position: 'relative', top: '0%' }}>
                        <CustomSlider
                          style={styles.slider}
                          minimumValue={0}
                          maximumValue={120 * 1000}
                          step={1000}
                          value={settings.initIntro || 0}
                          onValueChange={(value: number) => setSettings(prev => ({ ...prev, initIntro: value }))}
                          minimumTrackTintColor={theme.slider_active_color}
                          maximumTrackTintColor={theme.slider_inactive_color}
                          thumbTintColor={theme.slider_thumb_color}
                          trackStyle={{
                            height: xmCarUIEle(16),
                            borderRadius: xmCarUIEle(30)
                          }}
                          thumbStyle={{
                            width: xmCarUIEle(24),
                            height: xmCarUIEle(24),
                            borderRadius: xmCarUIEle(12),
                            shadowColor: '#000',
                            shadowOffset: {
                              width: 0,
                              height: 2,
                            },
                            shadowOpacity: 0.25,
                            shadowRadius: 3.84,
                            elevation: 5,
                          }}
                        />
                        {recommendButtonVisible ? <View style={{ position: 'relative', left: `${(settings.recommendIntro / (120 * 1000)) * 100}%`, top: xmCarUIEle(5), transform: [{ translateX: -xmCarUIEle(60) }] }}>
                          <Image style={[{ width: xmCarUIEle(140) }, { tintColor: themeContext.dialog_button_color }]} source={require('../../../RNImage/light/ic_recommend_tag.webp')} />
                          <GlobalText style={[styles.suggestText, { width: xmCarUIEle(140), height: xmCarUIEle(55), textAlign: 'center', textAlignVertical: 'center', borderRadius: xmCarUIEle(8), backgroundColor: themeContext.dialog_button_color, color: themeContext.titleColor }]}>建议位置</GlobalText>
                        </View> : <View style={{ width: xmCarUIEle(140), height: xmCarUIEle(55) }} />}
                      </View>
                    </View>
                    <GlobalText style={[styles.timeText, { color: themeContext.titleColor }]}>{formatTime(120)}</GlobalText>
                  </View>
                </View>

                {/* 片尾 */}
                <View style={styles.sliderSection}>
                  <GlobalText style={[styles.sliderLabel, { color: themeContext.titleColor }]}>跳过片尾 ({formatTime(Math.floor(settings.initOutro / 1000 || 0))})</GlobalText>
                  <View style={{
                    width: '100%',
                    flexDirection: 'row',
                  }}>
                    <GlobalText style={[styles.timeText, { color: themeContext.titleColor }]}>0s</GlobalText>
                    <View style={{ flexDirection: 'column', flex: 1, alignItems: 'flex-start' }}>
                      <View style={{ width: '100%', position: 'relative', top: '0%' }}>
                        <CustomSlider
                          style={styles.slider}
                          minimumValue={0}
                          maximumValue={120 * 1000}
                          step={1000}
                          value={settings.initOutro || 0}
                          onValueChange={(value: number) => {
                            setSettings(prev => ({ ...prev, initOutro: value }))
                          }}
                          minimumTrackTintColor={theme.slider_active_color}
                          maximumTrackTintColor={theme.slider_inactive_color}
                          thumbTintColor={theme.slider_thumb_color}
                          trackStyle={{
                            height: xmCarUIEle(16),
                            borderRadius: xmCarUIEle(30)
                          }}
                          thumbStyle={{
                            width: xmCarUIEle(24),
                            height: xmCarUIEle(24),
                            borderRadius: xmCarUIEle(12),
                            shadowColor: '#000',
                            shadowOffset: {
                              width: 0,
                              height: 2,
                            },
                            shadowOpacity: 0.25,
                            shadowRadius: 3.84,
                            elevation: 5,
                          }}
                        />
                        {recommendButtonVisible ? <View style={{ position: 'relative', left: `${(settings.recommendOutro / (120 * 1000)) * 100}%`, top: xmCarUIEle(5), transform: [{ translateX: -xmCarUIEle(60) }] }}>
                          <Image style={{ width: xmCarUIEle(140) }} source={require('../../../RNImage/light/ic_recommend_tag.webp')} />
                          <GlobalText style={[styles.suggestText, { width: xmCarUIEle(140), height: xmCarUIEle(55), textAlign: 'center', textAlignVertical: 'center', borderRadius: xmCarUIEle(8), backgroundColor: themeContext.dialog_button_color, color: themeContext.titleColor }]}>建议位置</GlobalText>
                        </View> : <View />}
                      </View>
                    </View>
                    <GlobalText style={[styles.timeText, { color: themeContext.titleColor }]}>{formatTime(120)}</GlobalText>
                  </View>
                </View>
              </View>

              <View style={styles.footer}>
                <Touch style={styles.saveButton} onPress={handleSave}>
                  <GlobalText style={styles.saveText}>保存</GlobalText>
                </Touch>
                <Touch style={[styles.cancelButton, { backgroundColor: themeContext.dialog_button_color }]} onPress={handleClose}>
                  <GlobalText style={[styles.cancelText, { color: themeContext.titleColor }]}>取消</GlobalText>
                </Touch>
              </View>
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
    // backgroundColor: 'rgba(250, 250, 250, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#F7F9FC',
    borderRadius: xmCarUIEle(16),
    width: '60%',
    height: '70%',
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
  backButton: {
    padding: xmCarUIEle(8),
    left: 0,
  },
  backIcon: {
    fontSize: xmCarUIFont(32),
    color: '#999999',
  },
  title: {
    fontSize: xmCarUIFont(32),
    fontWeight: 'bold',
    color: '#131313',
    textAlign: 'center',
    fontFamily: 'PingFangSC-Medium',
  },
  recommendButton: {
    width: '30%',
    backgroundColor: '#F5F5F5',
    borderRadius: xmCarUIEle(8),
    paddingVertical: xmCarUIEle(12),
    alignSelf: 'center', // 添加居中对齐
  },
  recommendText: {
    height: xmCarUIEle(70),
    fontSize: xmCarUIFont(28),
    borderRadius: xmCarUIEle(8),
    color: '#666666',
    textAlign: 'center',
    textAlignVertical: 'center',
    lineHeight: xmCarUIEle(70)
  },
  sliderContainer: {
    flex: 1,
    flexDirection: 'column',
    marginTop: xmCarUIEle(30),
    marginBottom: xmCarUIEle(10),
    alignSelf: 'center',
    justifyContent: 'center', // 垂直居中
    alignItems: 'center', // 水平居中
  },
  sliderSection: {
    width: '100%',
    alignItems: 'flex-start',
    flexDirection: 'column',
    justifyContent: 'space-between',
    marginBottom: xmCarUIEle(50),
  },
  sliderLabel: {
    fontSize: xmCarUIFont(28),
    fontWeight: '500',
    fontFamily: 'PingFangSC-Medium',
    color: '#444444',
    marginStart: xmCarUIEle(100),
  },
  slider: {
    width: '100%',
    alignSelf: 'center', // 纵向居中
    borderRadius: xmCarUIEle(16),
    // marginTop: xmCarUIEle(17)
  },
  suggestText: {
    fontSize: xmCarUIFont(28),
    fontWeight: '500',
    fontFamily: 'PingFangSC-Medium',
    color: '#444444',
    backgroundColor: '#EAEDF2',
  },
  timeRange: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: xmCarUIEle(8),
  },
  timeText: {
    width: xmCarUIEle(80),
    height: '100%',
    fontSize: xmCarUIFont(28),
    fontWeight: '500',
    fontFamily: 'PingFangSC-Medium',
    color: '#444444',
    textAlign: 'center'
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: xmCarUIEle(20),
    alignItems: 'center',
    paddingHorizontal: xmCarUIEle(120),
  },
  cancelButton: {
    width: xmCarUIEle(320),
    backgroundColor: '#F5F5F5',
    borderRadius: xmCarUIEle(8),
    paddingVertical: xmCarUIEle(12),
    marginRight: xmCarUIEle(10),
    marginStart: xmCarUIEle(80),
  },
  cancelText: {
    fontSize: xmCarUIFont(28),
    color: '#666666',
    textAlign: 'center',
  },
  saveButton: {
    width: xmCarUIEle(300),
    backgroundColor: '#FF4444',
    borderRadius: xmCarUIEle(8),
    paddingVertical: xmCarUIEle(12),
    marginLeft: xmCarUIEle(10),
  },
  saveText: {
    fontSize: xmCarUIFont(28),
    color: '#FFFFFF',
    textAlign: 'center',
  },
})

export default memo(SkipSettingsDialog) 