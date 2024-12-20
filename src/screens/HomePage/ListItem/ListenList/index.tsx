import { StyleSheet, View } from 'react-native'
import React from 'react'
import ModuleHeader from '../ModuleHeader'
import { TabContentListenList } from '../../../../types/tabContent'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import AlbumItem from '../../../../components/AlbumItem'

type Props = {
  data: TabContentListenList
}

const ListenList = ({ data }: Props) => {
  console.log('🐵listen data', data)

  return (
    <View style={styles.container}>
      <ModuleHeader label={data.title} />
      <View style={styles.listWrapper}>
        {data.module_data.scene.data.body.map((item, index) => {
          return <AlbumItem album={item.album} index={index} key={index} />
        })}
      </View>
    </View>
  )
}

export default ListenList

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
