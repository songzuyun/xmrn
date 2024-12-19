import { Image, StyleSheet, View } from 'react-native'
import React from 'react'
import icon_cover_light from '../../appImages/icon_cover_light'
import { xmUIEle } from '../../utils/bigScreen'

type Props = {
  cover: string
}

const CoverImage = ({ cover }: Props) => {
  return (
    <View style={styles.coverWrapper}>
      <Image style={styles.cover} source={{ uri: cover }} />
      <Image style={styles.coverMask} source={icon_cover_light} />
    </View>
  )
}

export default CoverImage

const styles = StyleSheet.create({
  coverWrapper: {
    position: 'relative',
    width: xmUIEle(202.5),
    height: xmUIEle(180),
  },
  cover: {
    width: xmUIEle(180),
    height: xmUIEle(180),
    borderRadius: xmUIEle(4),
    overflow: 'hidden',
  },
  coverMask: {
    position: 'absolute',
    width: xmUIEle(34),
    height: xmUIEle(154),
    right: xmUIEle(0),
    top: xmUIEle((180 - 154) / 2),
    zIndex: 1,
    tintColor: '#d3d7d8',
  },
})
