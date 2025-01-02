import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { xmUIEle } from '../../utils/bigScreen'
import { Touch } from '@xmly/rn-components'

type Props = {
  label: string
  renderImage: () => React.ReactNode
  handleRetry?: () => void
}

const EmptyView = ({ label, renderImage, handleRetry }: Props) => {
  const handlePress = () => {
    if (handleRetry && typeof handleRetry === 'function') {
      handleRetry()
    }
  }
  return (
    <Touch activeOpacity={1} onPress={handlePress}>
      <View style={styles.container}>
        {renderImage()}
        <Text style={styles.label}>{label}</Text>
      </View>
    </Touch>
  )
}

export default EmptyView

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
