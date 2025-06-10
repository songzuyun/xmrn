import React, { memo } from 'react'
import { View, Text, StyleSheet, ImageBackground, NativeModules } from 'react-native'
import { Touch } from '@xmly/rn-components'
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import { ThemeContext } from '../../../../context/themeContext'
import panoramicBg from '../../../../appImages/panoramic_bg'
import NativeRNAudioPlayer from '../../../../specs/NativeRNAudioPlayer'

const PanoramicTryOut = () => {
  const handleTryOut = () => {
    // 直接播放全景声内容
    // NativeRNAudioPlayer.play(123456) // 替换为实际的全景声内容ID
  }

  return (
    <View style={styles.container}>
      <ImageBackground 
        source={{ uri: panoramicBg }}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.content}>
          <Text style={styles.title}>喜马拉雅全景声专区</Text>
          <Text style={styles.subtitle}>感受独听级体验，你的专属车载剧场</Text>
          <Touch 
            style={styles.button}
            onPress={handleTryOut}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>立即体验</Text>
          </Touch>
        </View>
      </ImageBackground>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: xmCarUIHSpace(52),
    marginBottom: xmCarUIVSpace(60),
    height: xmCarUIVSpace(240),
    borderRadius: xmCarUIEle(16),
    overflow: 'hidden',
  },
  background: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingLeft: xmCarUIHSpace(40),
  },
  title: {
    fontSize: xmCarUIFont(32),
    color: '#FFFFFF',
    fontWeight: '500',
    marginBottom: xmCarUIVSpace(8),
  },
  subtitle: {
    fontSize: xmCarUIFont(24),
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: xmCarUIVSpace(24),
  },
  button: {
    backgroundColor: '#FFFFFF',
    borderRadius: xmCarUIEle(24),
    paddingHorizontal: xmCarUIHSpace(24),
    paddingVertical: xmCarUIVSpace(8),
    alignSelf: 'flex-start',
  },
  buttonText: {
    fontSize: xmCarUIFont(24),
    color: '#333333',
    fontWeight: '500',
  },
})

export default memo(PanoramicTryOut) 