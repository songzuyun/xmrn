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

type Props = {
  data: TabContentGuessList
}

const GuessLikeList = ({ data }: Props) => {
  const handleJumpGuessLikeList = () => {
    Toast.info('跳转到猜你喜欢列表页')
  }

  const handleAlbumExpo = (item: GuessItemData) => {
    eventReport.guessLikeExpo({
      ubtTraceId: '',
      rec_trace: safetyToString(item.rec_track),
      rec_src: item.rec_src,
      albumId: safetyToString(item.album.id),
    })
  }
  const handleAlbumClick = (item: GuessItemData) => {
    eventReport.guessLikeClick({
      ubtTraceId: '',
      rec_trace: safetyToString(item.rec_track),
      rec_src: item.rec_src,
      albumId: safetyToString(item.album.id),
    })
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
