import { View, StyleSheet, Text } from 'react-native'
import React, { memo } from 'react'
import { GuessItemData } from '../../../../types/tabContent'
import CoverImage from '../../../../components/CoverImage'
import { xmUIEle, xmUIFont } from '../../../../utils/bigScreen'
import isEqual from 'lodash.isequal'

type Props = {
  item: GuessItemData
  index: number
}

const AlbumItem = ({ item, index }: Props) => {
  return (
    <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
      <CoverImage
        cover={item.album.cover.middle?.url}
        playCount={item.album.play_count}
        tags={item.album.subscript_configs}
      />
      <Text style={styles.title} numberOfLines={2}>
        {item.album.title}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: xmUIEle(202.46),
    marginLeft: xmUIEle(28.5),
  },
  title: {
    marginTop: xmUIEle(10.7),
    fontSize: xmUIFont(29),
    lineHeight: xmUIEle(39.5),
    fontWeight: '500',
    color: '#444444',
  },
})
export default memo(AlbumItem, isEqual)
