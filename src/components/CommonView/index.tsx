import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { xmUIEle } from '../../utils/bigScreen'
import { Touch } from '@xmly/rn-components'

type Props = {
  label: string
  renderImage: () => React.ReactNode
  handlePress?: () => void
}

const CommonView = ({ label, renderImage, handlePress }: Props) => {
  const _handlePress = () => {
    if (handlePress && typeof handlePress === 'function') {
      handlePress()
    }
  }
  return (
    <Touch activeOpacity={1} onPress={_handlePress}>
      <View style={styles.container}>
        {renderImage()}
        <Text style={styles.label}>{label}</Text>
      </View>
    </Touch>
  )
}

export default CommonView

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  label: {
    fontSize: xmUIEle(26),
    lineHeight: xmUIEle(56),
    color: '#aaa',
  },
})
