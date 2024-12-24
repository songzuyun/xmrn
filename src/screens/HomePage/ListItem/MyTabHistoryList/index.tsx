import { NativeModules, StyleSheet, View } from 'react-native'
import React from 'react'
import { TabContentHistoryList } from '../../../../types/tabContent'
import { xmUIEle, xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import ModuleHeader from '../ModuleHeader'
import AlbumItem from '../../../../components/AlbumItem'

type Props = {
  data: TabContentHistoryList
}

const MyTabHistoryList = ({ data }: Props) => {
  const handleJumpHistoryPage = () => {
    NativeModules.Page.start('tingcar://open?msg_type=history')
  }

  return (
    <View style={styles.container}>
      <ModuleHeader label='我的历史' onPress={handleJumpHistoryPage} />
      <View style={styles.listWrapper}>
        {data?.module_data?.item_list.map((item, index) => {
          return (
            <AlbumItem key={item.album.id} album={item.album} index={index} />
          )
        })}
      </View>
    </View>
  )
}

export default MyTabHistoryList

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
