import { View, StyleSheet } from 'react-native'
import React from 'react'
import { RankItemData } from '../../../../types/tabContent'
import CoverImage from '../../../../components/CoverImage'
import { xmUIEle } from '../../../../utils/bigScreen'

type Props = {
  item: RankItemData
  index: number
}

const RankItem = ({ item, index }: Props) => {
  return (
    <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
      <CoverImage cover={item.cover_path} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginLeft: xmUIEle(28.5),
  },
})
export default RankItem
