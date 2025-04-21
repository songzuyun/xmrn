import { StyleSheet, View } from 'react-native'
import React, { memo, useContext } from 'react'
import { xmCarUIEle } from '../../utils/bigScreen'
import { Touch } from '@xmly/rn-components'
import isEqual from 'lodash.isequal'
import { ThemeContext } from '../../context/themeContext'
import GlobalText from '../GlobalText'

type Props = {
  label: string
  renderImage: () => React.ReactNode
  handlePress?: () => void
}

const CommonView = ({ label, renderImage, handlePress }: Props) => {
  const theme = useContext(ThemeContext)
  
  const _handlePress = () => {
    if (handlePress && typeof handlePress === 'function') {
      handlePress()
    }
  }
  return (
    <View style={styles.container}>
      {renderImage()}
      <GlobalText style={styles.label}>{label}</GlobalText>
      {handlePress && typeof handlePress === 'function' && (
        <Touch activeOpacity={0.8} onPress={_handlePress} style={styles.retryButton}>
          <GlobalText style={[styles.retryText, { color: theme.tab_active_title_color }]}>重试</GlobalText>
        </Touch>
      )}
    </View>
  )
}

export default memo(CommonView, isEqual)

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  label: {
    fontSize: xmCarUIEle(26),
    lineHeight: xmCarUIEle(56),
    color: '#aaa',
  },
  
  retryButton: {
    width: xmCarUIEle(136),
    height: xmCarUIEle(72),
    borderRadius: xmCarUIEle(6),
    backgroundColor: 'rgba(98, 112, 132, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: xmCarUIEle(40),
  },
  
  retryText: {
    fontSize: xmCarUIEle(28),
    fontWeight: '500',
  },
})
