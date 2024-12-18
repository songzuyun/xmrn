import { View, Text, Image, StyleSheet } from 'react-native'
import React from 'react'
import { RankItemData } from '../../../../types/tabContent'
import { xmUIEle } from '../../../../utils/bigScreen'

type Props = {
  item: RankItemData
}

const RankItem = ({ item }: Props) => {
  return (
    <View style={styles.container}>
      <Image style={styles.cover} source={{ uri: item.cover_path }} />
      <Text>{item.rank_name}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {},
  cover: {
    width: xmUIEle(180),
    height: xmUIEle(180),
    borderRadius: xmUIEle(4),
    overflow: 'hidden',
  },
})
export default RankItem
