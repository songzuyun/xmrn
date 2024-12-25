import { NativeModules, StyleSheet, View } from 'react-native'
import React from 'react'
import ModuleHeader from '../ModuleHeader'
import { TabContentListenList } from '../../../../types/tabContent'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import AlbumItem from '../../../../components/AlbumItem'
import { LIST_MAX_LENGTH } from '../../../../constants'
import TrackItem from '../../../../components/TrackItem'

type Props = {
  data: TabContentListenList
}

const ListenList = ({ data }: Props) => {
  const handleJumpScenePage = () => {
    NativeModules.Page.start(
      `tingcar://open?msg_type=scene&scene_title=${data.module_data.name}&scene_id=${data.module_data.scene.id}&scene_namespace=${data.module_data.namespace}`,
    )
  }
  return (
    <View style={styles.container}>
      <ModuleHeader label={data.title} onPress={handleJumpScenePage} />
      <View style={styles.listWrapper}>
        {data.module_data.scene.data.body
          ?.slice(0, LIST_MAX_LENGTH)
          ?.map((item, index) => {
            if (item.biz_type === 'Track' && item.track) {
              return <TrackItem track={item.track} index={index} key={index} />
            } else if (item.biz_type === 'Album' && item.album) {
              return <AlbumItem album={item.album} index={index} key={index} />
            } else {
              return null
            }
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
