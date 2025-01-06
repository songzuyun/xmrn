import { View, StyleSheet } from 'react-native'
import React from 'react'
import ModuleHeader from '../ModuleHeader'
import {
  GuessItemData,
  TabContentGuessList,
} from '../../../../types/tabContent'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import { LIST_MAX_LENGTH } from '../../../../constants'
import AlbumItem from '../../../../components/AlbumItem'
import { Toast } from '@xmly/rn-sdk'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import { TabItem, TabType } from '../../../../types/tab'

type Props = {
  data: TabContentGuessList
  tabData: TabItem
}

const GuessLikeList = ({ data, tabData }: Props) => {
  const handleJumpGuessLikeList = () => {
    Toast.info('跳转到猜你喜欢列表页')
  }

  const handleAlbumExpo = (item: GuessItemData) => {
    if (tabData.tab_type === TabType.Recommend) {
      eventReport.guessLikeExpo({
        ubtTraceId: '',
        rec_trace: safetyToString(item.rec_track),
        rec_src: item.rec_src,
        albumId: safetyToString(item.album.id),
      })
    } else if (tabData.tab_type === TabType.Common) {
      eventReport.channelPageGuessLikeExpo({
        channelId: safetyToString(item.category_id),
        channelName: item.category_name,
        albumId: safetyToString(item.album.id),
      })
    }
  }
  const handleAlbumClick = (item: GuessItemData) => {
    if (tabData.tab_type === TabType.Recommend) {
      eventReport.guessLikeClick({
        ubtTraceId: '',
        rec_trace: safetyToString(item.rec_track),
        rec_src: item.rec_src,
        albumId: safetyToString(item.album.id),
      })
    } else if (tabData.tab_type === TabType.Common) {
      eventReport.channelPageGuessLikeClick({
        channelId: safetyToString(item.category_id),
        channelName: item.category_name,
        albumId: safetyToString(item.album.id),
      })
    }
  }

  return (
    <View style={styles.container}>
      <ModuleHeader label={data.title} onPress={handleJumpGuessLikeList} />
      <View style={styles.listWrapper}>
        {data.module_data.item_list
          ?.slice(0, LIST_MAX_LENGTH)
          .map((item, index) => {
            return (
              <AlbumItem
                key={index}
                album={item.album}
                index={index}
                handleExpoEventReport={() => handleAlbumExpo(item)}
                handleClickEventReport={() => handleAlbumClick(item)}
              />
            )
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
