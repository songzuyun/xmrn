import { View, StyleSheet, NativeModules } from 'react-native'
import React from 'react'
import ModuleHeader from '../ModuleHeader'
import {
  AlbumT,
  TabContentAlbumOrTrackList,
} from '../../../../types/tabContent'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import { LIST_MAX_LENGTH } from '../../../../constants'
import AlbumItem from '../../../../components/AlbumItem'
import TrackItem from '../../../../components/TrackItem'
import { ModuleType } from '../../../../types/moduleType'
import { TabItem, TabType } from '../../../../types/tab'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'

type Props = {
  data: TabContentAlbumOrTrackList
  tabData: TabItem
}

const AlbumOrTrackList = ({ data, tabData }: Props) => {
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

    if (
      tabData.tab_type === TabType.Common &&
      data.module_type === ModuleType.MODULE_TYPE_PANORAMIC_ALBUMS
    ) {
      eventReport.panoramicSoundPageAlbumAllClick()
    }
    NativeModules.Page.start(uri)
  }

  const handleAlbumClick = (item: AlbumT) => {
    if (tabData.tab_type === TabType.Common) {
      if (data.module_type === ModuleType.MODULE_TYPE_RANK) {
        eventReport.channelPageRankListItemClick({
          channelId: safetyToString(tabData.id),
          channelName: tabData.tab_name,
          rankId: safetyToString(data.module_data.rank_id),
          rankName: data.title,
          contentId: safetyToString(item.id),
        })
      } else if (data.module_type === ModuleType.MODULE_TYPE_PANORAMIC_ALBUMS) {
        eventReport.panoramicSoundPageAlbumClick({
          albumId: safetyToString(item.id),
          label_tab_id: '',
        })
      }
    }
  }
  if (data.module_data.album_list || data.module_data.track_list) {
    return (
      <View>
        <ModuleHeader label={data.title} onPress={handleJumpListenList} />
        <View style={styles.listWrapper}>
          {data.module_data.album_list
            ?.slice(0, LIST_MAX_LENGTH)
            .map((item, index) => {
              return (
                <AlbumItem
                  key={index}
                  album={item}
                  index={index}
                  tabData={tabData}
                  handleClickEventReport={() => handleAlbumClick(item)}
                />
              )
            })}
          {data.module_data.track_list
            ?.slice(0, LIST_MAX_LENGTH)
            .map((item, index) => {
              return (
                <TrackItem
                  key={index}
                  track={item}
                  index={index}
                  tabData={tabData}
                />
              )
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

export default AlbumOrTrackList
