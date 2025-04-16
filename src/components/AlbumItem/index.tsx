import { View, StyleSheet, NativeModules } from 'react-native'
import React, { memo, useContext } from 'react'
import { AlbumT } from '../../types/tabContent'
import CoverImage from '../../components/CoverImage'
import { xmCarUIEle, xmCarUIFont } from '../../utils/bigScreen'
import isEqual from 'lodash.isequal'
import { ThemeContext } from '../../context/themeContext'
import { Touch } from '@xmly/rn-components'
import { useAlbumLayout } from '../../context/AlbumlayoutContext'
import GlobalText from '../GlobalText'

type Props = {
  album?: AlbumT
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
  const { albumItemWidth, albumItemMargin } = useAlbumLayout();
  if (!album) {
    return null
  }

  const handleJumpAlbumPage = () => {
    let url = `tingcar://open?msg_type=album&album_id=${album.id}`
    if (album.play_source !== null) {
      url += `&play_source=${album.play_source}`
    }
    NativeModules.Page.start(
      url,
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
      <View style={[styles.container, index === 0 ? { marginLeft: 0 } : { marginLeft: albumItemMargin }]}>
        <CoverImage
          cover={album.cover.large?.url ?? album.cover.middle?.url}
          playCount={album.play_count}
          tags={album.subscript_configs}
          withRankNumber={withRankNumber}
          playerId={album.id.toString()}
          rankNumber={index + 1}
        />
        <GlobalText
          style={[styles.title, { color: theme.item_title_color, width: albumItemWidth}]}
          numberOfLines={2}>
          {album.title}
        </GlobalText>
      </View>
    </Touch>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    marginTop: xmCarUIEle(16),
    fontSize: xmCarUIFont(24),
    lineHeight: xmCarUIFont(34),
    fontWeight: '500',
    color: '#ff131313',
  },
})
export default memo(AlbumItem, isEqual)
