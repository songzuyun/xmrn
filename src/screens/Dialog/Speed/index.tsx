import React, { memo, useState, useCallback, useEffect } from 'react'
import { View, Text, StyleSheet, Modal, NativeModules, Slider, Switch } from 'react-native'
import { Touch } from '@xmly/rn-components'
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace } from '../../../utils/bigScreen'
import SpeedManager from './SpeedManager'

const MIN_SPEED = 0.5
const MAX_SPEED = 2.5
const STEP_SIZE = 0.1
const MAJOR_TICKS = [0.5, 1.0, 1.5, 2.0, 2.5]

const SpeedDialog = () => {
  const [visible, setVisible] = useState(false)
  const [currentSpeed, setCurrentSpeed] = useState(1.0)
  const [applyToAlbum, setApplyToAlbum] = useState(false)

  useEffect(() => {
    const handleChange = ({ visible, speed }: { visible: boolean; speed: number }) => {
      setVisible(visible)
      if (speed !== undefined) {
        setCurrentSpeed(speed)
      }
    }

    SpeedManager.on('change', handleChange)
    return () => {
      SpeedManager.removeListener('change', handleChange)
    }
  }, [])

  const handleSpeedChange = useCallback((speed: number) => {
    // const roundedSpeed = Math.round(speed * 10) / 10 // 四舍五入到一位小数
    // SpeedManager.setSpeed(roundedSpeed)
    // NativeModules.RNAudioPlayer.setPlaySpeed(roundedSpeed)
  }, [])

  const handleSpeedAdjust = useCallback((increment: boolean) => {
    const newSpeed = increment 
      ? Math.min(currentSpeed + STEP_SIZE, MAX_SPEED)
      : Math.max(currentSpeed - STEP_SIZE, MIN_SPEED)
    handleSpeedChange(newSpeed)
  }, [currentSpeed])

  const handleClose = useCallback(() => {
    SpeedManager.hide()
  }, [])

  // 渲染刻度线
  const renderTicks = () => {
    const ticks = []
    for (let speed = MIN_SPEED; speed <= MAX_SPEED; speed += STEP_SIZE) {
      const isMajorTick = MAJOR_TICKS.includes(speed)
      ticks.push(
        <View 
          key={speed} 
          style={[
            styles.tick,
            isMajorTick ? styles.majorTick : styles.minorTick,
            { left: `${((speed - MIN_SPEED) / (MAX_SPEED - MIN_SPEED)) * 100}%` }
          ]}
        >
          {isMajorTick && (
            <Text style={styles.tickLabel}>{speed.toFixed(1)}x</Text>
          )}
        </View>
      )
    }
    return ticks
  }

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
          style={styles.content}
          activeOpacity={1}
          onPress={(e: any) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <Text style={styles.title}>当前倍速</Text>
            <Touch style={styles.closeButton} onPress={handleClose}>
              <Text style={styles.closeIcon}>✕</Text>
            </Touch>
          </View>

          <View style={styles.speedControl}>
            <Touch 
              style={styles.adjustButton} 
              onPress={() => handleSpeedAdjust(false)}
            >
              <Text style={styles.adjustIcon}>-</Text>
            </Touch>
            <Text style={styles.currentSpeed}>{currentSpeed.toFixed(1)}x</Text>
            <Touch 
              style={styles.adjustButton} 
              onPress={() => handleSpeedAdjust(true)}
            >
              <Text style={styles.adjustIcon}>+</Text>
            </Touch>
          </View>

          <View style={styles.sliderContainer}>
            <View style={styles.ticksContainer}>
              {Array.from({ length: ((MAX_SPEED - MIN_SPEED) / 0.5) + 1 }).map((_, index) => {
                const speed = MIN_SPEED + (index * 0.5)
                const isActive = speed <= currentSpeed
                return (
                  <View key={index} style={styles.tick}>
                    <View style={[styles.tickLine, isActive && styles.activeTick]} />
                    <Text style={[styles.tickLabel, isActive && styles.activeLabel]}>
                      {speed.toFixed(1)}x
                    </Text>
                  </View>
                )
              })}
            </View>
            <Slider
              style={styles.slider}
              minimumValue={MIN_SPEED}
              maximumValue={MAX_SPEED} 
              step={STEP_SIZE}
              value={currentSpeed}
              onValueChange={handleSpeedChange}
              minimumTrackTintColor="#FF5100"
              maximumTrackTintColor="#EEEEEE"
              thumbTintColor="#FF5100"
            />
          </View>

          <View style={styles.footer}>
            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>仅应用在此专辑</Text>
              <Switch 
                value={applyToAlbum}
                onValueChange={setApplyToAlbum}
                trackColor={{ false: '#EEEEEE', true: '#FF5100' }}
              />
            </View>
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
    width: '80%',
    maxWidth: xmCarUIEle(600),
    padding: xmCarUIEle(20),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: xmCarUIEle(30),
  },
  title: {
    fontSize: xmCarUIFont(28),
    fontWeight: '600',
    color: '#333333',
    flex: 1,
    textAlign: 'center',
  },
  closeButton: {
    padding: xmCarUIEle(8),
    position: 'absolute',
    right: 0,
  },
  closeIcon: {
    fontSize: xmCarUIFont(24),
    color: '#999999',
  },
  speedControl: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: xmCarUIEle(40),
  },
  adjustButton: {
    width: xmCarUIEle(60),
    height: xmCarUIEle(60),
    borderRadius: xmCarUIEle(30),
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adjustIcon: {
    fontSize: xmCarUIFont(36),
    color: '#666666',
    textAlign: 'center',
    lineHeight: xmCarUIFont(36),
  },
  currentSpeed: {
    fontSize: xmCarUIFont(40),
    fontWeight: '600',
    color: '#333333',
    marginHorizontal: xmCarUIHSpace(30),
  },
  sliderContainer: {
    marginVertical: xmCarUIEle(20),
    paddingHorizontal: xmCarUIHSpace(20),
  },
  ticksContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: xmCarUIEle(10),
    paddingHorizontal: xmCarUIHSpace(10),
  },
  tick: {
    alignItems: 'center',
  },
  tickLine: {
    width: 1,
    height: xmCarUIEle(10),
    backgroundColor: '#CCCCCC',
    marginBottom: xmCarUIEle(4),
  },
  activeTick: {
    backgroundColor: '#FF5100',
  },
  tickLabel: {
    fontSize: xmCarUIFont(12),
    color: '#999999',
  },
  activeLabel: {
    color: '#FF5100',
  },
  slider: {
    width: '100%',
    height: xmCarUIEle(40),
  },
  footer: {
    marginTop: xmCarUIEle(20),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#EEEEEE',
    paddingTop: xmCarUIEle(20),
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: xmCarUIFont(24),
    color: '#666666',
  },
})

export default memo(SpeedDialog) 