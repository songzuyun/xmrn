import { View, StyleSheet, NativeModules } from 'react-native'
import React from 'react'
import ModuleHeader from '../ModuleHeader'
import { TabContentAlbumOrTrackList } from '../../../../types/tabContent'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import { LIST_MAX_LENGTH } from '../../../../constants'
import AlbumItem from '../../../../components/AlbumItem'
import TrackItem from '../../../../components/TrackItem'
import { ModuleType } from '../../../../types/moduleType'

type Props = {
  data: TabContentAlbumOrTrackList
}

const AlbumOrTrackList = ({ data }: Props) => {
  const handleJumpListenList = () => {
    let uri
    if (data.module_type === ModuleType.MODULE_TYPE_RANK) {
      uri = `tingcar://open?msg_type=rank&rank_id=${
        data.module_data.rank_id
      }&content_type=${
        data.module_data.content_type === 1
          ? 'TRACK'
          : data.module_data.content_type === 2
          ? 'ALBUM'
          : ''
      }`
    } else {
      uri = `tingcar://open?msg_type=column&page_title=${
        data.title
      }&column_id=${data.module_data.column_id}&content_type=${
        data.module_data.album_list
          ? 'ALBUM'
          : data.module_data.track_list
          ? 'TRACK'
          : ''
      }`
    }
    NativeModules.Page.start(uri)
  }
  if (
    data.module_data.album_list
    // || data.module_data.track_list // TODO: 暂时不展示
  ) {
    return (
      <View>
        <ModuleHeader label={data.title} onPress={handleJumpListenList} />
        <View style={styles.listWrapper}>
          {data.module_data.album_list
            ?.slice(0, LIST_MAX_LENGTH)
            .map((item, index) => {
              return <AlbumItem key={index} album={item} index={index} />
            })}
          {/* // TODO: 暂时不展示 */}
          {/* {data.module_data.track_list
            ?.slice(0, LIST_MAX_LENGTH)
            .map((item, index) => {
              return <TrackItem key={index} track={item} index={index} />
            })} */}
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

export default AlbumOrTrackList
