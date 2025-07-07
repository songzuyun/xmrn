import React from 'react'
import { View, StyleSheet, Animated, ActivityIndicator } from 'react-native'
import GlobalText from '../GlobalText'
import { xmCarUIEle } from '../../utils/bigScreen'

const REFRESH_HEADER_HEIGHT = xmCarUIEle(60)

// 使用Animated包装GlobalText以支持旋转动画
const AnimatedText = Animated.createAnimatedComponent(GlobalText)

type RefreshHeaderProps = {
  refreshing?: boolean
  refreshText?: string
  refreshingText?: string
  refreshTextColor?: string
}

const RefreshHeader: React.FC<RefreshHeaderProps> = ({
  refreshing = false,
  refreshText = '下拉并释放即可刷新',
  refreshingText = '正在刷新...',
  refreshTextColor = '#666',
}) => {
  return (
    <View style={[styles.refreshHeader, { backgroundColor: 'transparent', borderWidth: 0 }]}>      
      <View style={[styles.refreshIconContainer, { backgroundColor: 'transparent', borderWidth: 0 }]}>        
        <AnimatedText
          style={[styles.refreshArrow, { color: refreshTextColor, transform: [{ rotate: refreshing ? '180deg' : '0deg' }] }]}
        >
          ↓
        </AnimatedText>
      </View>
      <GlobalText style={[styles.refreshText, { color: refreshTextColor }]}>        
        {refreshing ? refreshingText : refreshText}
      </GlobalText>
      {refreshing && (
        <ActivityIndicator color={refreshTextColor} style={{ marginLeft: 5 }} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  refreshHeader: {
    height: REFRESH_HEADER_HEIGHT,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshArrow: {
    fontSize: xmCarUIEle(16),
  },
  refreshText: {
    marginLeft: xmCarUIEle(8),
    fontSize: xmCarUIEle(14),
  },
})

export default RefreshHeader 