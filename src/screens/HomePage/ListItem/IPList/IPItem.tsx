import { Image, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { IPItemData } from '../../../../types/tabContent'
import { xmUIEle, xmUIFont, xmUIHSpace } from '../../../../utils/bigScreen'

type Props = {
  item: IPItemData
  index: number
}

const IPItem = ({ item, index }: Props) => {
  return (
    <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
      <Image
        style={styles.cover}
        source={{ uri: item.hot_ip_icon }}
        resizeMode='contain'
      />
      <Text style={styles.title}>{item.hot_ip_name}</Text>
    </View>
  )
}

export default IPItem

const styles = StyleSheet.create({
  container: {
    width: xmUIEle(195),
    alignItems: 'center',
    marginLeft: xmUIHSpace(35),
  },
  cover: {
    width: xmUIEle(195),
    height: xmUIEle(195),
    marginBottom: xmUIEle(15),
  },
  title: {
    fontSize: xmUIFont(28),
    fontWeight: '500',
    color: '#444444',
  },
})
