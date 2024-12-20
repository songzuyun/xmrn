import { View, StyleSheet } from 'react-native'
import React from 'react'
import ModuleHeader from '../ModuleHeader'
import { TabContentAlbumList } from '../../../../types/tabContent'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import { LIST_MAX_LENGTH } from '../../../../constants'
import AlbumItem from '../../../../components/AlbumItem'

type Props = {
  data: TabContentAlbumList
}

const AlbumList = ({ data }: Props) => {
  console.log('albumList data', data)

  if (data.module_data.album_list) {
    return (
      <View>
        <ModuleHeader label={data.title} />
        <View style={styles.listWrapper}>
          {data.module_data.album_list
            ?.slice(0, LIST_MAX_LENGTH)
            .map((item, index) => {
              return <AlbumItem key={index} album={item} index={index} />
            })}
        </View>
      </View>
    )
  } else {
    return null
  }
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

export default AlbumList
