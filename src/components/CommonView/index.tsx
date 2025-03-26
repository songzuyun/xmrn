import { StyleSheet, Text, View } from 'react-native'
import React, { memo } from 'react'
import { xmCarUIEle } from '../../utils/bigScreen'
import { Touch } from '@xmly/rn-components'
import isEqual from 'lodash.isequal'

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
})
