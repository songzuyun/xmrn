import React, { memo, useState, useCallback, useEffect, useMemo, useContext } from 'react'
import { View, Text, StyleSheet, Modal, Switch, TouchableOpacity, Animated, NativeModules, ToastAndroid } from 'react-native'
import { Touch } from '@xmly/rn-components'
import { xmCarUIEle, xmCarUIFont } from '../../../utils/bigScreen'
import SpeedManager from './SpeedManager'
import { useContainerSize } from '../../../context/ContainerSizeContext'
import { ThemeContext } from '../../../context/themeContext'
import themes from '../../../theme'

/**
 * 倍速播放弹窗组件
 */
const SpeedDialog = () => {
  const [visible, setVisible] = useState(false)
  const [currentSpeed, setCurrentSpeed] = useState(1.0)
  const [onlyForAlbum, setOnlyForAlbum] = useState(false)
  const slideAnim = useMemo(() => new Animated.Value(0), [])
  const { layoutOrientation } = useContainerSize();

  const speeds = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0]
  const scales = [0.1, 0.1, 0.1, 0.1]
  const MIN_SPEED = 0.5
  const MAX_SPEED = 3.0

  // 计算滑块位置
  const calculateSlidePosition = useCallback((speed: number) => {
    const position = ((speed - MIN_SPEED) / (MAX_SPEED - MIN_SPEED)) * 100
    return Math.max(0, Math.min(100, position))
  }, [MIN_SPEED, MAX_SPEED])

  // 更新滑块位置的动画
  const updateSlidePosition = useCallback((speed: number) => {
    const position = calculateSlidePosition(speed)
    Animated.spring(slideAnim, {
      toValue: position,
      useNativeDriver: false,
      friction: 8,
      tension: 40
    }).start()
  }, [slideAnim, calculateSlidePosition])

  useEffect(() => {
    NativeModules.RNAudioPlayer.getPlaySpeed().then((speed: number) => {  
      setCurrentSpeed(speed)
      updateSlidePosition(speed)
    })
  }, [visible])

  useEffect(() => {
    const handleChange = ({ visible }: { visible: boolean }) => {
      setVisible(visible)
    }

    SpeedManager.on('change', handleChange)
    return () => {
      SpeedManager.removeListener('change', handleChange)
    }
  }, [])

  const handleClose = useCallback(() => {
    SpeedManager.hide()
  }, [])

  const handleSpeedSelect = useCallback((speed: number) => {
    setCurrentSpeed(speed)
    updateSlidePosition(speed)
    // TODO: 调用原生方法设置播放速度
    NativeModules.RNAudioPlayer.setPlaySpeed(speed)
  }, [updateSlidePosition])

  const handleSpeedAdjust = useCallback((increment: boolean) => {
    setCurrentSpeed(prevSpeed => {
      const newSpeed = increment
        ? Math.min(prevSpeed + 0.1, MAX_SPEED)
        : Math.max(prevSpeed - 0.1, MIN_SPEED)
      const roundedSpeed = Number(newSpeed.toFixed(1))
      updateSlidePosition(roundedSpeed)
      NativeModules.RNAudioPlayer.setPlaySpeed(roundedSpeed)
      return roundedSpeed
    })
  }, [updateSlidePosition])

  const handleOnlyForAlbumChange = useCallback((value: boolean) => {
    setOnlyForAlbum(value)
    // TODO: 调用原生方法设置是否仅应用于当前专辑
    ToastAndroid.show('播放器暂不支持设置' , ToastAndroid.SHORT)
  }, [])

  // 获取最接近当前速度的预设速度
  const closestPresetSpeed = useMemo(() => {
    return speeds.reduce((closest, speed) => {
      return Math.abs(speed - currentSpeed) < Math.abs(closest - currentSpeed) ? speed : closest
    }, speeds[0])
  }, [currentSpeed, speeds])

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
          onPress={() => handleSpeedSelect(Number(scaleValue.toFixed(1)))}
        >
          <Text style={[
            styles.scaleText,
            Math.abs(currentSpeed - scaleValue) < 0.05 && styles.speedTextActive
          ]}>|</Text>
        </TouchableOpacity>
      );
    }
    return scales;
  };

  const isDarkMode = useContext(ThemeContext)
  console.log('🎨🎨🎨 主题', isDarkMode)

  const isPortrait = layoutOrientation === 1
  console.log('🎨🎨🎨 布局方向', layoutOrientation)



  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <Touch
        style={styles.container}
        activeOpacity={1}
        onPress={handleClose}
      >
        <Touch
          style={[styles.content, isPortrait ? { width: '80%', height: '60%' } : { width: '60%', height: '70%' } , { backgroundColor: isDarkMode ? themes.dark.dialog_content_bg_color : themes.light.dialog_content_bg_color }]}
          activeOpacity={1}
          onPress={(e: any) => e.stopPropagation()}
        >
          {/* 标题和关闭按钮 */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
            <Text style={[styles.title, { color: isDarkMode ? themes.dark.listColor : themes.light.listColor }]}>当前倍速</Text>
          </View>

          {/* 当前倍速显示 */}
          <Text style={[styles.currentSpeed, { color: isDarkMode ? themes.dark.listColor : themes.light.listColor }]}>{currentSpeed.toFixed(1)}x</Text>

          {/* 倍速选择器 */}
          <View style={styles.speedSelector}>
            <TouchableOpacity
              style={styles.decreaseButton}
              onPress={() => handleSpeedAdjust(false)}
            >
              <Text style={styles.buttonText}>-</Text>
            </TouchableOpacity>

            <View style={styles.speedOptionsContainer}>
              <View style={styles.speedOptions}>
                {speeds.map((speed, index) => (
                  <React.Fragment key={speed}>
                    <TouchableOpacity
                      style={styles.speedOption}
                      onPress={() => handleSpeedSelect(speed)}
                    >
                      <Text style={[
                        styles.speedText,
                        Math.abs(currentSpeed - speed) < 0.05 && styles.speedTextActive
                      ]}>{speed.toFixed(1)}x</Text>
                    </TouchableOpacity>
                    {index < speeds.length - 1 && (
                      <View style={styles.scaleContainer}>
                        {renderScales(speed, speeds[index + 1])}
                      </View>
                    )}
                  </React.Fragment>
                ))}
                <Animated.View
                  style={[
                    styles.slider,
                    {
                      left: slideAnim.interpolate({
                        inputRange: [-2,105],        // 输入范围从0到100
                        outputRange: ['0%', '100%']   // 对应的输出范围从5%到95%的位置
                      })
                    }
                  ]}
                >
                  <Text style={styles.sliderText}>{currentSpeed.toFixed(1)}x</Text>
                </Animated.View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.increaseButton}
              onPress={() => handleSpeedAdjust(true)}
            >
              <Text style={styles.buttonText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* 仅应用于当前专辑开关 */}
          <View style={[styles.settingItem,  { backgroundColor: isDarkMode ? '#3B3B3C' : '#FFFFFF' }]}>
            <Text style={[styles.settingLabel, { color: isDarkMode ? themes.dark.listColor : themes.light.listColor }]}>只应用到本专辑</Text>
            <Switch
              value={onlyForAlbum}
              onValueChange={handleOnlyForAlbumChange}
              trackColor={{ false: '#EEEEEE', true: '#FF5100' }}
              thumbColor={'#FFFFFF'}
            />
          </View>
        </Touch>
      </Touch>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#FFFFFF',
    borderRadius: xmCarUIEle(16),
    padding: xmCarUIEle(24),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: xmCarUIEle(24),
  },
  closeButton: {
    position: 'absolute',
    left: 0,
    padding: xmCarUIEle(8),
  },
  closeText: {
    fontSize: xmCarUIFont(32),
    color: '#999999',
  },
  title: {
    fontSize: xmCarUIFont(32),
    color: '#333333',
    fontWeight: '600',
  },
  currentSpeed: {
    fontSize: xmCarUIFont(80),
    color: '#131313',
    textAlign: 'center',
    marginTop: xmCarUIEle(136),
    marginBottom: xmCarUIEle(24),
    fontWeight: 'bold',
  },
  speedSelector: {
    width: '80%',
    alignSelf: 'center', 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: xmCarUIEle(132)
  },
  decreaseButton: {
    width: xmCarUIEle(48),
    height: xmCarUIEle(48),
    backgroundColor: '#393942',
    borderRadius: xmCarUIEle(24),
    justifyContent: 'center',
    alignItems: 'center',
  },
  increaseButton: {
    width: xmCarUIEle(48),
    height: xmCarUIEle(48),
    backgroundColor: '#393942',
    borderRadius: xmCarUIEle(24),
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: xmCarUIFont(32),
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  speedOptionsContainer: {
    flex: 1,
    height: xmCarUIEle(124),
    marginHorizontal: xmCarUIEle(16),
    position: 'relative',
  },
  speedOptions: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: xmCarUIEle(124),
    paddingVertical: xmCarUIEle(8),
    paddingHorizontal: xmCarUIEle(40),
    flex: 1,
    minHeight: xmCarUIEle(64),
  },
  speedOption: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: xmCarUIEle(8),
    paddingHorizontal: xmCarUIEle(2),
    minWidth: xmCarUIEle(50),
    height: xmCarUIEle(64),
  },
  scaleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    flex: 0.6,
    height: xmCarUIEle(64),
  },
  scaleOption: {
    alignItems: 'center',
    justifyContent: 'center',
    width: xmCarUIEle(2),
  },
  scaleText: {
    fontSize: xmCarUIFont(16),
    color: '#999999',
    fontWeight: '300',
  },
  speedText: {
    fontSize: xmCarUIFont(32),
    color: '#666666',
    fontWeight: '500',
  },
  speedTextActive: {
    color: '#333333',
    fontWeight: '500',
  },
  sliderText: {
    fontSize: xmCarUIFont(32),
    color: '#333333',
    fontWeight: '500',
    textAlign: 'center',
    width: '100%',
  },
  slider: {
    position: 'absolute',
    width: xmCarUIEle(100),
    height: xmCarUIEle(100),
    backgroundColor: '#FFFFFF',
    borderRadius: xmCarUIEle(100),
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
    paddingVertical: xmCarUIEle(36),
    borderRadius: xmCarUIEle(8),
    paddingHorizontal: xmCarUIEle(40),
    marginBottom: xmCarUIEle(64), // 修改为64以位于父组件底部
    marginHorizontal: xmCarUIEle(240),
  },

  settingLabel: {
    fontSize: xmCarUIFont(28),
    color: '#333333',
    fontWeight: '500',
  },
})

export default memo(SpeedDialog) 