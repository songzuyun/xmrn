import { StyleSheet, View } from 'react-native'
import React from 'react'
import { AlbumT, TabContentSubscribeList } from '../../../../types/tabContent'
import ModuleHeader from '../ModuleHeader'
import { xmUIEle, xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import AlbumItem from '../../../../components/AlbumItem'
import { NativeModules } from 'react-native'

type Props = {
  data: TabContentSubscribeList
}

const MyTabSubscribeList = ({ data }: Props) => {
  const handleJumpSubscribePage = () => {
    NativeModules.Page.start('tingcar://open?msg_type=subscription')
  }

  return (
    <View style={styles.container}>
      <ModuleHeader label='我的订阅' onPress={handleJumpSubscribePage} />
      <View style={styles.listWrapper}>
        {data?.module_data?.item_list.map((item, index) => {
          const album = item as AlbumT
          return <AlbumItem key={album.id} album={album} index={index} />
        })}
      </View>
    </View>
  )
}

export default MyTabSubscribeList

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrapper: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginHorizontal: xmUIHSpace(52),
    marginBottom: xmUIVSpace(60),
    minHeight: xmUIEle(268),
  },
})
