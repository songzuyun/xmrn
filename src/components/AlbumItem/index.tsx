import { View, StyleSheet, Text, NativeModules } from 'react-native'
import React, { memo, useContext } from 'react'
import { AlbumT } from '../../types/tabContent'
import CoverImage from '../../components/CoverImage'
import { xmCarUIEle, xmCarUIFont } from '../../utils/bigScreen'
import isEqual from 'lodash.isequal'
import { ThemeContext } from '../../context/themeContext'
import { Touch } from '@xmly/rn-components'
import { useAlbumLayout } from '../../context/AlbumlayoutContext'

type Props = {
  album: AlbumT
  index: number
  withRankNumber?: boolean
  handleClickEventReport?: () => void
  handleExpoEventReport?: () => void
}

const AlbumItem = ({
  album,
  index,
  withRankNumber,
  handleClickEventReport,
}: Props) => {
  const theme = useContext(ThemeContext)
  const { albumItemWidth } = useAlbumLayout();
  if (!album) {
    return null
  }

  const handleJumpAlbumPage = () => {
    NativeModules.Page.start(
      `tingcar://open?msg_type=album&album_id=${album.id}`,
    )
    if (
      handleClickEventReport &&
      typeof handleClickEventReport === 'function'
    ) {
      handleClickEventReport()
    }
  }
  return (
    <Touch activeOpacity={1} onPress={handleJumpAlbumPage}>
      <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
        <CoverImage
          cover={album.cover.middle?.url}
          playCount={album.play_count}
          tags={album.subscript_configs}
          withRankNumber={withRankNumber}
          playerId={album.id.toString()}
          rankNumber={index + 1}
        />
        <Text
          style={[styles.title, { color: theme.item_title_color, width: albumItemWidth}]}
          numberOfLines={2}>
          {album.title}
        </Text>
      </View>
    </Touch>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginLeft: xmCarUIEle(32),
  },
  title: {
    marginTop: xmCarUIEle(10.7),
    fontSize: xmCarUIFont(29),
    lineHeight: xmCarUIEle(39.5),
    fontWeight: '500',
    fontFamily: 'HarmonyOS_Sans_SC',
    color: '#444444',
  },
})
export default memo(AlbumItem, isEqual)
