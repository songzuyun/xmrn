import React, { memo, useState, useCallback, useEffect, useContext } from 'react'
import { View, StyleSheet, Modal, Image, TouchableWithoutFeedback } from 'react-native'
// import Slider from "react-native-slider"
import { Touch } from '@xmly/rn-components'
import { xmCarUIEle, xmCarUIFont, xmCarUIShortSpace } from '../../../utils/bigScreen'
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
  const theme = useContext(ThemeContext)
  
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

  const isDarkMode = useContext(DarkModeContext)
  console.log('🎨🎨🎨 深浅色', isDarkMode)
  const buttonTextColor = isDarkMode ? '#DCDCDC' : '444444'
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade">
      <TouchableWithoutFeedback
        onPress={handleClose}>
        <View style={[
          styles.container,
          {
            backgroundColor: 'transparent'
          }
        ]}>
          <TouchableWithoutFeedback>
          <View style={[
            styles.content,
            {
              width: isPortrait ? xmCarUIShortSpace(856) : xmCarUIEle(1200),
              height: isPortrait ? xmCarUIEle(800) : xmCarUIShortSpace(800),
              backgroundColor: theme.dialog_content_bg_color,
              borderRadius: xmCarUIShortSpace(16),
              paddingHorizontal: isPortrait ? xmCarUIShortSpace(20) : xmCarUIEle(20),
              paddingTop: isPortrait ? xmCarUIEle(20) : xmCarUIShortSpace(20)
            }
          ]}>
              <View style={[styles.header, { marginBottom: isPortrait ? xmCarUIShortSpace(20) : xmCarUIEle(20) }]}>
                <TouchableWithoutFeedback onPress={handleClose} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                  <View style={{  paddingLeft: isPortrait ? xmCarUIShortSpace(8) :xmCarUIEle(8), paddingTop: isPortrait ? xmCarUIEle(12) : xmCarUIShortSpace(12)}}>
                    <Image style={{ width: xmCarUIShortSpace(48), height: xmCarUIShortSpace(48) }} source={ImageLoader.loadImage('icon_dialog_back')} />
                  </View>
                </TouchableWithoutFeedback>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: isPortrait ? xmCarUIEle(12) : xmCarUIShortSpace(12) }}>
                  <GlobalText style={[styles.title, { 
                    fontSize: isPortrait ? xmCarUIShortSpace(32) : xmCarUIFont(32),
                    color: theme.titleColor,
                    fontWeight: 'bold'
                  }]}>跳过头尾</GlobalText>
                </View>
                <View style={{ width: xmCarUIEle(40) }} />
              </View>

              {recommendButtonVisible ? (
                <Touch
                  style={[
                    styles.recommendButton,
                    {
                      backgroundColor: theme.dialog_content_bg_color,
                      borderRadius: isPortrait ? xmCarUIShortSpace(8) : xmCarUIEle(8),
                      paddingVertical: isPortrait ? xmCarUIShortSpace(12) : xmCarUIEle(12)
                    }
                  ]}
                  onPress={handleResetToRecommended}>
                  <GlobalText style={[
                    styles.recommendText,
                    {
                      height: isPortrait ? xmCarUIShortSpace(70) : xmCarUIEle(70),
                      fontSize: isPortrait ? xmCarUIShortSpace(28) : xmCarUIFont(28),
                      borderRadius: isPortrait ? xmCarUIShortSpace(8) : xmCarUIEle(8),
                      lineHeight: isPortrait ? xmCarUIShortSpace(70) : xmCarUIEle(70),
                      color: buttonTextColor,
                      backgroundColor: theme.dialog_button_color
                    }
                  ]}>定位到建议位置</GlobalText>
                </Touch>
              ) : <View />}

              <View style={[
                styles.sliderContainer,
                {
                  marginTop: isPortrait ? xmCarUIShortSpace(30) : xmCarUIEle(30),
                  marginBottom: isPortrait ? xmCarUIShortSpace(10) : xmCarUIEle(10),
                  paddingHorizontal: isPortrait ? xmCarUIShortSpace(36) : xmCarUIEle(110)
                }
              ]}>
                {/* 片头 */}
                <View style={[
                  styles.sliderSection,
                  { marginBottom: isPortrait ? xmCarUIShortSpace(50) : xmCarUIEle(50) }
                ]}>
                  <GlobalText style={[
                    styles.sliderLabel,
                    {
                      fontSize: isPortrait ? xmCarUIShortSpace(28) : xmCarUIFont(28),
                      marginStart: isPortrait ? 0 : xmCarUIEle(100),
                      color: buttonTextColor
                    }
                  ]}>跳过片头 ({formatTime(Math.floor(settings.initIntro / 1000 || 0))})</GlobalText>
                  <View style={{ width: '100%', flexDirection: 'row' }}>
                    <GlobalText style={[
                      styles.timeText,
                      {
                        width: isPortrait ? undefined : xmCarUIEle(80),
                        fontSize: isPortrait ? xmCarUIShortSpace(28) : xmCarUIFont(28),
                        color: buttonTextColor,
                        textAlign: isPortrait ? 'left' : 'center'
                      }
                    ]}>0s</GlobalText>
                    <View style={{ flexDirection: 'column', flex: 1, alignItems: 'flex-start', marginLeft: isPortrait ? xmCarUIShortSpace(8) : 0, marginRight: isPortrait ? xmCarUIShortSpace(17) : 0 }}>
                      <View style={{ width: '100%', position: 'relative', top: '0%' }}>
                        <CustomSlider
                          style={{ 
                            width: '100%',
                            alignSelf: 'center',
                            borderRadius: isPortrait ? xmCarUIShortSpace(16) : xmCarUIEle(16)
                          }}
                          minimumValue={0}
                          maximumValue={120 * 1000}
                          step={1000}
                          value={settings.initIntro || 0}
                          onValueChange={(value: number | number[]) => {
                            console.log('🎨🎨🎨 onValueChange 1111', value)
                            if (Array.isArray(value)) {
                              setSettings(prev => ({ ...prev, initIntro: value[0] as number }))
                            } else {
                              setSettings(prev => ({ ...prev, initIntro: value as number }))
                            }
                          }}
                          minimumTrackTintColor={theme.slider_active_color}
                          maximumTrackTintColor={theme.slider_inactive_color}
                          thumbTintColor={theme.slider_thumb_color}
                          trackStyle={{
                            height: isPortrait ? xmCarUIShortSpace(16) : xmCarUIEle(16),
                            borderRadius: isPortrait ? xmCarUIShortSpace(30) : xmCarUIEle(30)
                          }}
                          thumbStyle={{
                            width: isPortrait ? xmCarUIShortSpace(24) : xmCarUIEle(24),
                            height: isPortrait ? xmCarUIShortSpace(24) : xmCarUIEle(24),
                            borderRadius: isPortrait ? xmCarUIShortSpace(12) : xmCarUIEle(12),
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.25,
                            shadowRadius: 3.84,
                            elevation: 5,
                          }}
                        />
                        {recommendButtonVisible ? (
                          <View style={{
                            position: 'relative',
                            left: `${(settings.recommendIntro / (120 * 1000)) * 100}%`,
                            top: isPortrait ? xmCarUIShortSpace(5) : xmCarUIEle(5),
                            transform: [{ translateX: isPortrait ? -xmCarUIShortSpace(60) : -xmCarUIEle(60) }]
                          }}>
                            <Image
                              style={[
                                {
                                  width: isPortrait ? xmCarUIShortSpace(140) : xmCarUIEle(140),
                                  tintColor: theme.dialog_button_color
                                }
                              ]}
                              source={require('../../../RNImage/light/ic_recommend_tag.webp')}
                            />
                            <GlobalText style={[
                              styles.suggestText,
                              {
                                width: isPortrait ? xmCarUIShortSpace(140) : xmCarUIEle(140),
                                height: isPortrait ? xmCarUIShortSpace(55) : xmCarUIEle(55),
                                fontSize: isPortrait ? xmCarUIShortSpace(28) : xmCarUIFont(28),
                                borderRadius: isPortrait ? xmCarUIShortSpace(8) : xmCarUIEle(8),
                                backgroundColor: theme.dialog_button_color,
                                color: buttonTextColor
                              }
                            ]}>建议位置</GlobalText>
                          </View>
                        ) : (
                          <View style={{
                            width: isPortrait ? xmCarUIShortSpace(140) : xmCarUIEle(140),
                            height: isPortrait ? xmCarUIShortSpace(55) : xmCarUIEle(55)
                          }} />
                        )}
                      </View>
                    </View>
                    <GlobalText style={[
                      styles.timeText,
                      {
                        width: isPortrait ? undefined : xmCarUIEle(80),
                        fontSize: isPortrait ? xmCarUIShortSpace(28) : xmCarUIFont(28),
                        color: buttonTextColor,
                        textAlign: isPortrait ? 'left' : 'center'
                      }
                    ]}>{formatTime(120)}</GlobalText>
                  </View>
                </View>

                {/* 片尾 */}
                <View style={[
                  styles.sliderSection,
                  { marginBottom: isPortrait ? xmCarUIShortSpace(50) : xmCarUIEle(50) }
                ]}>
                  <GlobalText style={[
                    styles.sliderLabel,
                    {
                      fontSize: isPortrait ? xmCarUIShortSpace(28) : xmCarUIFont(28),
                      marginStart: isPortrait ? 0 : xmCarUIEle(100),
                      color: buttonTextColor
                    }
                  ]}>跳过片尾 ({formatTime(Math.floor(settings.initOutro / 1000 || 0))})</GlobalText>
                  <View style={{ width: '100%', flexDirection: 'row' }}>
                    <GlobalText style={[
                      styles.timeText,
                      {
                        width: isPortrait ? undefined : xmCarUIEle(80),
                        fontSize: isPortrait ? xmCarUIShortSpace(28) : xmCarUIFont(28),
                        color: buttonTextColor,
                        textAlign: isPortrait ? 'left' : 'center'
                      }
                    ]}>0s</GlobalText>
                    <View style={{ flexDirection: 'column', flex: 1, alignItems: 'flex-start', marginLeft: isPortrait ? xmCarUIShortSpace(8) : 0, marginRight: isPortrait ? xmCarUIShortSpace(17) : 0 }}>
                      <View style={{ width: '100%', position: 'relative', top: '0%' }}>
                        <CustomSlider
                          style={{ 
                            width: '100%',
                            alignSelf: 'center',
                            borderRadius: isPortrait ? xmCarUIShortSpace(16) : xmCarUIEle(16)
                          }}
                          minimumValue={0}
                          maximumValue={120 * 1000}
                          step={1000}
                          value={settings.initOutro || 0}
                          onValueChange={(value: number | number[]) => {
                            console.log('🎨🎨🎨 onValueChange', value)
                            if (Array.isArray(value)) {
                              setSettings(prev => ({ ...prev, initOutro: value[0] as number }))
                            } else {
                              setSettings(prev => ({ ...prev, initOutro: value as number }))
                            }
                          }}
                          minimumTrackTintColor={theme.slider_active_color}
                          maximumTrackTintColor={theme.slider_inactive_color}
                          thumbTintColor={theme.slider_thumb_color}
                          trackStyle={{
                            height: isPortrait ? xmCarUIShortSpace(16) : xmCarUIEle(16),
                            borderRadius: isPortrait ? xmCarUIShortSpace(30) : xmCarUIEle(30)
                          }}
                          thumbStyle={{
                            width: isPortrait ? xmCarUIShortSpace(24) : xmCarUIEle(24),
                            height: isPortrait ? xmCarUIShortSpace(24) : xmCarUIEle(24),
                            borderRadius: isPortrait ? xmCarUIShortSpace(12) : xmCarUIEle(12),
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.25,
                            shadowRadius: 3.84,
                            elevation: 5,
                          }}
                        />
                        {recommendButtonVisible ? (
                          <View style={{
                            position: 'relative',
                            left: `${(settings.recommendOutro / (120 * 1000)) * 100}%`,
                            top: isPortrait ? xmCarUIShortSpace(5) : xmCarUIEle(5),
                            transform: [{ translateX: isPortrait ? -xmCarUIShortSpace(60) : -xmCarUIEle(60) }]
                          }}>
                            <Image
                              style={[
                                {
                                  width: isPortrait ? xmCarUIShortSpace(140) : xmCarUIEle(140),
                                  tintColor: theme.dialog_button_color
                                }
                              ]}
                              source={require('../../../RNImage/light/ic_recommend_tag.webp')}
                            />
                            <GlobalText style={[
                              styles.suggestText,
                              {
                                width: isPortrait ? xmCarUIShortSpace(140) : xmCarUIEle(140),
                                height: isPortrait ? xmCarUIShortSpace(55) : xmCarUIEle(55),
                                fontSize: isPortrait ? xmCarUIShortSpace(28) : xmCarUIFont(28),
                                borderRadius: isPortrait ? xmCarUIShortSpace(8) : xmCarUIEle(8),
                                backgroundColor: theme.dialog_button_color,
                                color: buttonTextColor
                              }
                            ]}>建议位置</GlobalText>
                          </View>
                        ) : <View />}
                      </View>
                    </View>
                    <GlobalText style={[
                      styles.timeText,
                      {
                        width: isPortrait ? undefined : xmCarUIEle(80),
                        fontSize: isPortrait ? xmCarUIShortSpace(28) : xmCarUIFont(28),
                        color: buttonTextColor,
                        textAlign: isPortrait ? 'left' : 'center'
                      }
                    ]}>{formatTime(120)}</GlobalText>
                  </View>
                </View>
              </View>

              <View style={[
                styles.footer,
                {
                  marginBottom: isPortrait ? xmCarUIShortSpace(40) : xmCarUIEle(40),
                  // paddingHorizontal: isPortrait ? xmCarUIShortSpace(120) : xmCarUIEle(120),
                  height: isPortrait ? xmCarUIEle(72) : xmCarUIShortSpace(72)
                }
              ]}>
                <Touch style={[
                  styles.saveButton,
                  {
                    width: isPortrait ? xmCarUIShortSpace(300) : xmCarUIEle(300),
                    borderRadius: isPortrait ? xmCarUIShortSpace(8) : xmCarUIEle(8),
                    paddingVertical: isPortrait ? xmCarUIShortSpace(12) : xmCarUIEle(12),
                    marginLeft: isPortrait ? xmCarUIShortSpace(10) : xmCarUIEle(10)
                  }
                ]} onPress={handleSave}>
                  <GlobalText style={[
                    styles.saveText,
                    { fontSize: isPortrait ? xmCarUIShortSpace(28) : xmCarUIFont(28) }
                  ]}>保存</GlobalText>
                </Touch>
                <Touch style={[
                  styles.cancelButton,
                  {
                    width: isPortrait ? xmCarUIShortSpace(320) : xmCarUIEle(320),
                    borderRadius: isPortrait ? xmCarUIShortSpace(8) : xmCarUIEle(8),
                    paddingVertical: isPortrait ? xmCarUIShortSpace(12) : xmCarUIEle(12),
                    marginRight: isPortrait ? xmCarUIShortSpace(10) : xmCarUIEle(10),
                    marginStart: isPortrait ? xmCarUIShortSpace(80) : xmCarUIEle(80),
                    backgroundColor: theme.dialog_button_color
                  }
                ]} onPress={handleClose}>
                  <GlobalText style={[
                    styles.cancelText,
                    {
                      fontSize: isPortrait ? xmCarUIShortSpace(28) : xmCarUIFont(28),
                      color: buttonTextColor
                    }
                  ]}>取消</GlobalText>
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#F7F9FC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    left: 0,
  },
  title: {
    fontWeight: 'bold',
    textAlign: 'center',
    fontFamily: 'PingFangSC-Medium',
  },
  recommendButton: {
    width: '30%',
    alignSelf: 'center',
  },
  recommendText: {
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  sliderContainer: {
    flex: 1,
    flexDirection: 'column',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sliderSection: {
    width: '100%',
    alignItems: 'flex-start',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  sliderLabel: {
    fontWeight: '500',
    fontFamily: 'PingFangSC-Medium',
  },
  slider: {
    width: '100%',
    alignSelf: 'center',
  },
  suggestText: {
    fontWeight: '500',
    fontFamily: 'PingFangSC-Medium',
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  timeText: {
    height: '100%',
    fontWeight: '500',
    fontFamily: 'PingFangSC-Medium',
    textAlign: 'center'
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
  },
  cancelText: {
    textAlign: 'center',
  },
  saveButton: {
    backgroundColor: '#FF4444',
  },
  saveText: {
    color: '#FFFFFF',
    textAlign: 'center',
  },
})

export default memo(SkipSettingsDialog) 