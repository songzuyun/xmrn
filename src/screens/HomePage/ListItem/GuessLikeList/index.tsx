import { View, StyleSheet } from 'react-native'
import React from 'react'
import ModuleHeader from '../ModuleHeader'
import { TabContentGuessList } from '../../../../types/tabContent'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import { LIST_MAX_LENGTH } from '../../../../constants'
import AlbumItem from '../../../../components/AlbumItem'

type Props = {
  data: TabContentGuessList
}

const GuessLikeList = ({ data }: Props) => {
  console.log('🦋guess data', data)

  return (
    <View style={styles.container}>
      <ModuleHeader label={data.title} />
      <View style={styles.listWrapper}>
        {data.module_data.item_list
          ?.slice(0, LIST_MAX_LENGTH)
          .map((item, index) => {
            return <AlbumItem key={index} album={item.album} index={index} />
          })}
      </View>
    </View>
  )
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrapper: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginHorizontal: xmUIHSpace(52),
    marginBottom: xmUIVSpace(60),
  },
})

export default GuessLikeList
