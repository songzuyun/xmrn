import React, { memo, useState, useCallback, useEffect } from 'react'
import { View, Text, StyleSheet, Modal, Slider } from 'react-native'
import { Touch } from '@xmly/rn-components'
import { xmCarUIEle, xmCarUIFont } from '../../../utils/bigScreen'
import SkipSettingsManager from './SkipSettingsManager'

interface SkipSettings {
  skipHead?: number
  skipTail?: number
  duration?: number
}

const SkipSettingsDialog = () => {
  const [visible, setVisible] = useState(false)
  const [settings, setSettings] = useState<SkipSettings>({})

  useEffect(() => {
    SkipSettingsManager.addShowListener((settings: SkipSettings) => {
      setVisible(true)
      setSettings(settings)
    })

    SkipSettingsManager.addHideListener(() => {
      setVisible(false)
    })

    return () => {
      SkipSettingsManager.removeListeners()
    }
  }, [])

  const handleClose = useCallback(() => {
    console.log('handleClose')
    SkipSettingsManager.hide()
  }, [])

  const handleSave = useCallback(() => {
    // TODO: 保存设置到本地或后端
    SkipSettingsManager.hide()
  }, [])

  const handleResetToRecommended = useCallback(() => {
    // 重置到推荐位置
    const recommendedSettings = SkipSettingsManager.getSettings()
    setSettings(recommendedSettings)
  }, [])

  const formatTime = (seconds: number) => {
    return `${seconds}s`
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
            <Touch style={styles.backButton} onPress={handleClose}>
              <Text style={styles.backIcon}>‹</Text>
            </Touch>
            <Text style={styles.title}>跳过头尾</Text>
          </View>

          <Touch
            style={styles.recommendButton}
            onPress={handleResetToRecommended}
          >
            <Text style={styles.recommendText}>定位到建议位置</Text>
          </Touch>

          <View style={styles.sliderContainer}>
            <View style={styles.sliderSection}>
              <Text style={styles.sliderLabel}>跳过片头 ({formatTime(Math.floor(settings.skipHead || 0))})</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.timeText}>0s</Text>
                <Slider
                  style={{ flex: 1, marginHorizontal: xmCarUIEle(10) }}
                  minimumValue={0}
                  maximumValue={settings.duration || 120}
                  value={settings.skipHead || 0}
                  onValueChange={(value) => setSettings(prev => ({ ...prev, skipHead: value }))}
                  minimumTrackTintColor="#FF5100"
                  maximumTrackTintColor="#EEEEEE"
                  thumbTintColor="#FF5100"
                />
                <Text style={styles.timeText}>{formatTime(settings.duration || 120)}</Text>
              </View>
            </View>

            <View style={styles.sliderSection}>
              <Text style={styles.sliderLabel}>跳过片尾 ({formatTime(Math.floor(settings.skipTail || 0))})</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.timeText}>0s</Text>
                <Slider
                  style={{ flex: 1, marginHorizontal: xmCarUIEle(10) }}
                  minimumValue={0}
                  maximumValue={settings.duration || 120}
                  value={settings.skipTail || 0}
                  onValueChange={(value) => setSettings(prev => ({ ...prev, skipTail: value }))}
                  minimumTrackTintColor="#FF5100"
                  maximumTrackTintColor="#EEEEEE"
                  thumbTintColor="#FF5100"
                />
                <Text style={styles.timeText}>{formatTime(settings.duration || 120)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.footer}>
            <Touch style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveText}>保存</Text>
            </Touch>
            <Touch style={styles.cancelButton} onPress={handleClose}>
              <Text style={styles.cancelText}>取消</Text>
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
    width: xmCarUIEle(32),
    height: xmCarUIEle(32),
    padding: xmCarUIEle(8),
    position: 'absolute',
    left: 0,
  },
  backIcon: {
    fontSize: xmCarUIFont(32),
    color: '#999999',
  },
  title: {
    flex: 1,
    fontSize: xmCarUIFont(32),
    fontWeight: '600',
    color: '#131313',
    textAlign: 'center',
    fontFamily: 'PingFangSC-Medium',
  },
  recommendButton: {
    width: '30%',
    backgroundColor: '#F5F5F5',
    borderRadius: xmCarUIEle(8),
    paddingVertical: xmCarUIEle(12),
    marginBottom: xmCarUIEle(30),
    alignSelf: 'center', // 添加居中对齐
  },
  recommendText: {
    fontSize: xmCarUIFont(28),
    color: '#666666',
    textAlign: 'center',
  },
  sliderContainer: {
    marginBottom: xmCarUIEle(30),
  },
  sliderSection: {
    marginBottom: xmCarUIEle(30),
  },
  sliderLabel: {
    fontSize: xmCarUIFont(28),
    color: '#444444',
    marginBottom: xmCarUIEle(20),
  },
  slider: {
    width: '100%',
    height: xmCarUIEle(40),
  },
  timeRange: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: xmCarUIEle(8),
  },
  timeText: {
    fontSize: xmCarUIFont(24),
    color: '#999999',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: xmCarUIEle(20),
  },
  cancelButton: {
    flex: 0.4,
    backgroundColor: '#F5F5F5',
    borderRadius: xmCarUIEle(8),
    paddingVertical: xmCarUIEle(12),
    marginRight: xmCarUIEle(10),
  },
  cancelText: {
    fontSize: xmCarUIFont(28),
    color: '#666666',
    textAlign: 'center',
  },
  saveButton: {
    flex: 0.4,
    backgroundColor: '#FF5100',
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