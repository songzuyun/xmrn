import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { xmUIEle } from '../../utils/bigScreen'

type Props = {
  label: string
  renderImage: () => React.ReactNode
}

const EmptyView = ({ label, renderImage }: Props) => {
  return (
    <View style={styles.container}>
      {renderImage()}
      <Text style={styles.label}>{label}</Text>
    </View>
  )
}

export default EmptyView

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'red',
  },

  label: {
    fontSize: xmUIEle(26),
    lineHeight: xmUIEle(56),
    color: '#aaa',
  },
})
