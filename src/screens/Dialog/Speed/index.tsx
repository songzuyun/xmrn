import React, { memo, useState, useCallback, useEffect, useMemo, useContext, useRef } from 'react'
import { View, StyleSheet, Modal, Switch, TouchableOpacity, Animated, NativeModules, ToastAndroid, PanResponder, LayoutChangeEvent, Image, TouchableWithoutFeedback } from 'react-native'
import { Touch } from '@xmly/rn-components'
import { xmCarUIEle, xmCarUIFont, xmCarUIShortSpace } from '../../../utils/bigScreen'
import SpeedManager from './SpeedManager'
import { useContainerSize } from '../../../context/ContainerSizeContext'
import { ThemeContext } from '../../../context/themeContext'
import GlobalText from '../../../components/GlobalText'
import ImageLoader from '../../../utils/imageLoader'
import NativeAlbumConfig from '../../../specs/NativeAlbumConfig'
import useRNImage from '../../../hooks/useRNImage'
/**
 * 倍速播放弹窗组件
 */

// 速度显示组件
const SpeedDisplay = memo(({ speed }: { speed: number }) => {
  const { layoutOrientation } = useContainerSize()
  const isPortrait = layoutOrientation === 1
  const themeContext = useContext(ThemeContext)

  return (
    <GlobalText style={[styles.currentSpeed, { 
      color: themeContext.titleColor,
      width: isPortrait ? xmCarUIShortSpace(180) : xmCarUIEle(180),
      fontSize: isPortrait ? xmCarUIShortSpace(80) : xmCarUIFont(80),
      marginHorizontal: isPortrait ? xmCarUIShortSpace(40) : xmCarUIEle(40)
    }]}>{speed.toFixed(1)}x</GlobalText>
  )
})

// 滑块文本组件
const SliderText = memo(({ speed }: { speed: number }) => {
  const themeContext = useContext(ThemeContext)
  
  return (
    <GlobalText style={[styles.sliderText, { 
      color: themeContext.listColor,
      fontSize: xmCarUIFont(32)
    }]}>{speed.toFixed(1)}x</GlobalText>
  )
})

// 刻度按钮组件
const SpeedOption = memo(({ 
  speed,
  onPress 
}: { 
  speed: number
  onPress: (speed: number) => void 
}) => {
  const themeContext = useContext(ThemeContext)

  return (
    <TouchableOpacity
      style={[styles.speedOption, {
        paddingVertical: xmCarUIEle(8),
        paddingHorizontal: xmCarUIEle(2),
        minWidth: xmCarUIEle(50),
        height: xmCarUIEle(64)
      }]}
      onPress={() => onPress(speed)}
    >
      <GlobalText style={[
        styles.speedText,
        { 
          color: themeContext.listColor,
          fontSize: xmCarUIFont(32)
        }
      ]}>{speed.toFixed(1)}x</GlobalText>
    </TouchableOpacity>
  )
})

const SpeedDialog = () => {
  const [visible, setVisible] = useState(false)
  const [currentSpeed, setCurrentSpeed] = useState(1.0)
  const speedRef = useRef(1.0)
  const cacheSpeed = useRef(1.0)
  const [onlyForAlbum, setOnlyForAlbum] = useState(false)
  const slideAnim = useMemo(() => new Animated.Value(0), [])
  const { layoutOrientation } = useContainerSize()
  const [sliderWidth] = useState(xmCarUIEle(48))
  const [trackWidth, setTrackWidth] = useState(0)
  const lastOffset = useRef(0)
  const initialDx = useRef(0)
  const prevTrackWidth = useRef(0)
  const { ic_speed_plus, ic_speed_minus } = useRNImage()

  const speeds = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0]
  const MIN_SPEED = 0.5
  const MAX_SPEED = 3.0

  // 更新速度显示
  const updateSpeedDisplay = useCallback((speed: number) => {
    speedRef.current = speed
    // 强制更新显示组件
    setCurrentSpeed(prev => {
      if (prev !== speed) {
        return speed
      }
      return prev
    })
  }, [])

  // 更新滑块位置的动画
  const updateSlidePosition = useCallback((speed: number) => {
    console.log('updateSlidePosition speed = ' + speed)
    console.log('updateSlidePosition trackWidth = ',prevTrackWidth.current)
    if (prevTrackWidth.current === 0) return
    const percentage = ((speed - MIN_SPEED) / (MAX_SPEED - MIN_SPEED)) * 100

    // Animated.timing(slideAnim, {
    //   toValue: percentage,
    //   duration: 100,
    //   useNativeDriver: true
    // }).start()
    slideAnim.setValue(percentage)
    lastOffset.current = percentage
  }, [slideAnim])

  

  // 初始化时获取速度配置
  useEffect(() => {
    const initializeSpeedConfig = async () => {
      const albumPlaySpeedInfo = await NativeAlbumConfig.getAlbumPlaySpeedConfig()
      console.log('🎨🎨🎨 专辑播放速度配置', albumPlaySpeedInfo)
      setOnlyForAlbum(albumPlaySpeedInfo.applyCurrentAlbum)
      setCurrentSpeed(albumPlaySpeedInfo.speed)
      cacheSpeed.current = albumPlaySpeedInfo.speed
    }
    initializeSpeedConfig()
  }, [visible])

  // 监听 trackWidth 变化，在获取到宽度后更新滑块位置
  useEffect(() => {
    if (trackWidth > 0 && currentSpeed) {
      updateSpeedDisplay(currentSpeed)
    }
  }, [trackWidth, currentSpeed, updateSpeedDisplay])

  useEffect(() => {
    console.log("entry trackWidth = ", trackWidth)
    console.log("entry prevTrackWidth = ", prevTrackWidth.current)
    if (trackWidth > 0 && prevTrackWidth.current === 0) {
      prevTrackWidth.current = trackWidth
      updateSlidePosition(currentSpeed)
    }
  }, [trackWidth,updateSlidePosition])

  useEffect(() => {
    const handleChange = ({ visible }: { visible: boolean }) => {
      setVisible(visible)
      if (!visible) {
        setTrackWidth(0)
        prevTrackWidth.current = 0
      }
    }

    SpeedManager.on('change', handleChange)
    return () => {
      SpeedManager.removeListener('change', handleChange)
    }
  }, [])

  const handleClose = useCallback(() => {
    SpeedManager.hide()
  }, [])


  // 统一的配置保存方法
  const saveConfig = useCallback(async (onlyForAlbum: boolean, oldSpeed: number, newSpeed: number) => {
    try {
      NativeAlbumConfig.setAlbumPlaySpeedConfig(onlyForAlbum, oldSpeed, newSpeed)
      
      console.log('🎨🎨🎨 配置保存成功', { onlyForAlbum, oldSpeed, newSpeed })
    } catch (error) {
      console.error('🎨🎨🎨 配置保存失败', error)
    }
  }, [])

  // 点击数字刻度-选择速度
  const handleSpeedSelect = useCallback((speed: number) => {
    console.log('entry handleSpeedSelect')
    if (currentSpeed !== speed) {
      cacheSpeed.current = currentSpeed
      setCurrentSpeed(speed)
      updateSpeedDisplay(speed)
      updateSlidePosition(speed)
      saveConfig(onlyForAlbum, cacheSpeed.current, speed)
    }
  }, [updateSpeedDisplay, currentSpeed, saveConfig, onlyForAlbum])

  // 点击加减按钮-调整速度
  const handleSpeedAdjust = useCallback((increment: boolean) => {
    setCurrentSpeed(prevSpeed => {
      const newSpeed = increment
        ? Math.min(prevSpeed + 0.1, MAX_SPEED)
        : Math.max(prevSpeed - 0.1, MIN_SPEED)
      const roundedSpeed = Number(newSpeed.toFixed(1))
      updateSpeedDisplay(roundedSpeed)
      updateSlidePosition(roundedSpeed)
      cacheSpeed.current = prevSpeed
      saveConfig(onlyForAlbum, prevSpeed, roundedSpeed)
      return roundedSpeed
    })
  }, [updateSpeedDisplay, saveConfig, onlyForAlbum])

  const handleOnlyForAlbumChange = useCallback((value: boolean) => {
    setOnlyForAlbum(value)
    saveConfig(value, cacheSpeed.current, currentSpeed)
  }, [currentSpeed, saveConfig])

  // 生成刻度线
  const renderScales = (startSpeed: number, endSpeed: number) => {
    const scaleCount = 4; // 两个数字之间的刻度线数量
    const scales = [];
    const step = (endSpeed - startSpeed) / (scaleCount + 1);
    for (let i = 1; i <= scaleCount; i++) {
      const scaleValue = startSpeed + (step * i);
      scales.push(
        <TouchableOpacity
          key={scaleValue}
          style={styles.scaleOption}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          onPress={() => handleSpeedSelect(Number(scaleValue.toFixed(1)))}
        >
          <GlobalText style={[
            styles.scaleText,
            Math.abs(currentSpeed - scaleValue) < 0.05 && styles.speedTextActive
          ]}>|</GlobalText>
        </TouchableOpacity>
      );
    }
    return scales;
  };

  const themeContext = useContext(ThemeContext)
  console.log('主题', themeContext)

  if (!themeContext) {
    return null
  }
  const isPortrait = layoutOrientation === 1
  console.log('布局方向', layoutOrientation)

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      if (trackWidth === 0) return

      const maxMove = trackWidth - sliderWidth
      const currentValue = Number(JSON.stringify(slideAnim))

      cacheSpeed.current = currentSpeed
      speedRef.current = currentSpeed
      console.log('🎨🎨🎨 手指按下时，缓存当前速度', cacheSpeed.current, currentSpeed)
      slideAnim.setOffset(0)
      slideAnim.setValue(currentValue)
      lastOffset.current = currentValue
      initialDx.current = 0
    },
    onPanResponderMove: (_, gestureState) => {
      if (trackWidth === 0) return
      
      const maxMove = trackWidth - sliderWidth
      const dx = gestureState.dx - initialDx.current
      console.log('🎨🎨🎨 滑动分析：', {
        gestureStateDx: gestureState.dx,
        initialDx: initialDx.current,
        dx,
        lastOffset: lastOffset.current,
        maxMove,
        trackWidth,
        sliderWidth
      })

      const moveX = lastOffset.current + (dx / maxMove) * 100
      const boundedX = Math.max(0, Math.min(100, moveX))
      
      // 计算速度时使用更精确的计算方式
      const speedRange = MAX_SPEED - MIN_SPEED
      const rawSpeed = MIN_SPEED + (boundedX / 100) * speedRange
      // 使用 Math.round 代替 toFixed 来避免浮点数精度问题
      const roundedSpeed = Math.round(rawSpeed * 10) / 10
      
      console.log('🎨🎨🎨 位置计算：', {
        moveX,
        boundedX,
        currentSpeed,
        rawSpeed,
        roundedSpeed
      })

      slideAnim.setValue(boundedX)

      if (roundedSpeed >= MIN_SPEED && roundedSpeed <= MAX_SPEED) {
        console.log('🎨🎨🎨 速度更新：', {
          roundedSpeed,
          currentSpeed,
          willUpdate: currentSpeed !== roundedSpeed
        })
        if (currentSpeed !== roundedSpeed) {
          updateSpeedDisplay(roundedSpeed)
          initialDx.current = gestureState.dx
          lastOffset.current = boundedX
          console.log('🎨🎨🎨 更新后：', {
            newInitialDx: initialDx.current,
            newLastOffset: lastOffset.current
          })
        }
      }
    },
    onPanResponderRelease: () => {
      // 松手时使用简单的动画过渡到最终位置
      const currentValue = Number(JSON.stringify(slideAnim))
      // 计算最终速度值
      const speedRange = MAX_SPEED - MIN_SPEED
      const finalSpeed = MIN_SPEED + (currentValue / 100) * speedRange
      const roundedFinalSpeed = Number(finalSpeed.toFixed(1))
      console.log('onPanResponderRelease currentValue = ', currentValue)
      console.log('roundedFinalSpeed = ',roundedFinalSpeed)
      // updateSpeedDisplay(roundedFinalSpeed)
      saveConfig(onlyForAlbum, cacheSpeed.current, roundedFinalSpeed)
      lastOffset.current = currentValue
    }
  }), [trackWidth, updateSpeedDisplay])

  const handleTrackLayout = useCallback((event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout
    console.log('handleTrackLayout called, width = ', width)
    console.log('current trackWidth state = ', trackWidth)
    if (width !== trackWidth) {
      console.log('setting new trackWidth')
      setTrackWidth(width)
    } else {
      console.log('width unchanged, not setting')
    }
  }, [trackWidth])

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <TouchableWithoutFeedback
        onPress={handleClose}
      >
        <View style={[styles.container, { backgroundColor: themeContext.dialog_mask_color }]}>
          <TouchableWithoutFeedback>
            <View style={[
              styles.content,
              {
                width: isPortrait ? xmCarUIShortSpace(856) : xmCarUIEle(1200),
                height: isPortrait ? xmCarUIEle(800) : xmCarUIShortSpace(800),
                backgroundColor: themeContext.dialog_content_bg_color,
                borderRadius: xmCarUIShortSpace(16),
                paddingHorizontal: isPortrait ? xmCarUIShortSpace(20) : xmCarUIEle(20),
                paddingTop: isPortrait ? xmCarUIEle(20) : xmCarUIShortSpace(20),
                // shadowColor: '#000000',
                // shadowOffset: {
                //   width: 0,
                //   height: 4
                // },
                // shadowOpacity: 0.18,
                // shadowRadius: 40,
                // elevation: 8,
              }
            ]}>
              <View style={[styles.header]}>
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
                  }]}>当前倍速</GlobalText>
                </View>
                <View style={{ width: xmCarUIEle(40) }} />
              </View>

              <View style={[styles.currentSpeedContainer, {
                marginTop: isPortrait ? xmCarUIEle(116) : xmCarUIShortSpace(116),
                height: isPortrait ? xmCarUIEle(100) : xmCarUIShortSpace(100),
                marginBottom: isPortrait ? xmCarUIEle(24) : xmCarUIShortSpace(24),
              }]}>
                <TouchableOpacity
                  style={[styles.speedButton, { 
                    justifyContent: 'center',
                    alignItems: 'center'
                  }]}
                  onPress={() => handleSpeedAdjust(false)}
                >
                  <Image 
                    source={ic_speed_minus}
                    style={{
                      width: xmCarUIShortSpace(68),
                      height: xmCarUIShortSpace(68),
                    }}
                  />
                </TouchableOpacity>
                <SpeedDisplay speed={currentSpeed} />
                <TouchableOpacity
                  style={[styles.speedButton, { 
                    justifyContent: 'center',
                    alignItems: 'center'
                  }]}
                  onPress={() => handleSpeedAdjust(true)}
                >
                  <Image 
                    source={ic_speed_plus}
                    style={{
                      width: xmCarUIShortSpace(68),
                      height: xmCarUIShortSpace(68),
                    }}
                  />
                </TouchableOpacity>
              </View>

              <View style={[styles.speedSelector, { 
                height: xmCarUIEle(124),
                marginHorizontal: isPortrait ? xmCarUIEle(36) : xmCarUIShortSpace(163)
              }]}>
                <View style={[styles.speedOptionsContainer, { 
                  backgroundColor: themeContext.dialog_speed_track_color,
                  borderRadius: xmCarUIEle(124),
                  minHeight: xmCarUIEle(64)
                }]}>
                  <View
                    style={[styles.speedOptions, { 
                      backgroundColor: themeContext.dialog_speed_track_color,
                      borderRadius: xmCarUIEle(124),
                      paddingHorizontal: xmCarUIEle(24),
                      minHeight: xmCarUIEle(64)
                    }]}
                    onLayout={handleTrackLayout}
                  >
                    {speeds.map((speed, index) => (
                      <React.Fragment key={speed}>
                        <SpeedOption 
                          speed={speed}
                          onPress={handleSpeedSelect}
                        />
                        {index < speeds.length - 1 && (
                          <View style={[styles.scaleContainer, {
                            height: xmCarUIEle(64)
                          }]}>
                            {renderScales(speed, speeds[index + 1])}
                          </View>
                        )}
                      </React.Fragment>
                    ))}
                    <Animated.View
                      {...panResponder.panHandlers}
                      style={[
                        styles.slider,
                        {
                          backgroundColor: themeContext.slider_thumb_color,
                          width: xmCarUIEle(100),
                          height: xmCarUIEle(100),
                          borderRadius: xmCarUIEle(100),
                          left: slideAnim.interpolate({
                            inputRange: [-2, 110],
                            outputRange: ['0%', '100%']
                          })
                        }
                      ]}
                    >
                      <SliderText speed={currentSpeed} />
                    </Animated.View>
                  </View>
                </View>
              </View>

              <View style={[styles.settingItem, { 
                backgroundColor: themeContext.dialog_setting_item_color, 
                marginHorizontal: isPortrait ? xmCarUIEle(68) : xmCarUIEle(240),
                paddingVertical: xmCarUIEle(36),
                borderRadius: xmCarUIEle(8),
                paddingHorizontal: xmCarUIEle(40),
                bottom: xmCarUIEle(64)
              }]}>
                <GlobalText style={[styles.settingLabel, { 
                  color: themeContext.listColor,
                  fontSize: xmCarUIFont(28)
                }]}>只应用到本专辑</GlobalText>
                <Switch
                  value={onlyForAlbum}
                  onValueChange={handleOnlyForAlbumChange}
                  trackColor={{ false: '#EEEEEE', true: '#FF5100' }}
                  thumbColor={'#FFFFFF'}
                />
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
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    // borderRadius: 16,
    // padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    left: 0,
    padding: 8,
  },
  closeText: {
    color: '#999999',
  },
  title: {
    fontWeight: 'bold',
    color: '#131313',
    textAlign: 'center',
    fontFamily: 'PingFangSC-Medium',
  },
  currentSpeedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentSpeed: {
    width: 180,
    color: '#131313',
    textAlign: 'center',
    fontWeight: 'bold',
    fontFamily: 'PingFangSC-Medium',
    marginHorizontal: 40,
  },
  speedButton: {
    width: 68,
    height: 68,
    backgroundColor: '#393942',
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
    alignSelf: 'center',
  },
  speedSelector: {
    height: 124,
    position: 'relative',
  },
  speedOptionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 124,
    flex: 1,
    minHeight: 64,
    position: 'relative',
  },
  speedOptions: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 124,
    paddingHorizontal: 24,
    minHeight: 64,
    position: 'relative',
  },
  speedOption: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 2,
    minWidth: 50,
    height: 64,
  },
  scaleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    flex: 0.6,
    height: 64,
  },
  scaleOption: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 2,
  },
  scaleText: {
    color: '#999999',
    fontWeight: '400',
    fontFamily: 'PingFangSC-Medium',
  },
  speedText: {
    color: '#666666',
    fontWeight: '500',
    fontFamily: 'PingFangSC-Medium',
  },
  speedTextActive: {
    color: '#333333',
    fontWeight: '500',
    fontFamily: 'PingFangSC-Medium',
  },
  sliderText: {
    color: '#333333',
    fontWeight: '500',
    fontFamily: 'PingFangSC-Medium',
    textAlign: 'center',
    width: '100%',
  },
  slider: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    position: 'absolute',
    left: 0,
    right: 0,
  },
  settingLabel: {
    color: '#333333',
    fontWeight: '500',
    alignSelf: 'center',
  },
})

export default memo(SpeedDialog) 