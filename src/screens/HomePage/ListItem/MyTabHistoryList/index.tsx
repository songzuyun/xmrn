import { NativeModules, StyleSheet, View } from 'react-native'
import React from 'react'
import { TabContentHistoryList } from '../../../../types/tabContent'
import { xmUIEle, xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import ModuleHeader from '../ModuleHeader'
import AlbumItem from '../../../../components/AlbumItem'
import EmptyView from '../../../../components/EmptyView'
import { Image } from 'react-native'
import no_subscribe from '../../../../appImages/no_subscribe'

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
        {data?.module_data?.item_list.length > 0 ? (
          data?.module_data?.item_list.map((item, index) => {
            return (
              <AlbumItem key={item.album.id} album={item.album} index={index} />
            )
          })
        ) : (
          <View style={{ flex: 1 }}>
            <EmptyView
              label='暂无听书数据'
              renderImage={() => {
                return (
                  <Image
                    style={{
                      width: xmUIEle(164),
                      height: xmUIEle(121),
                      marginBottom: xmUIEle(12),
                    }}
                    source={no_subscribe}
                  />
                )
              }}
            />
          </View>
        )}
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
