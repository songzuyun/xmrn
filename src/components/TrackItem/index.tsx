import { View, StyleSheet, Text, NativeModules } from 'react-native'
import React, { memo, useContext } from 'react'
import { TrackT } from '../../types/tabContent'
import CoverImage from '../CoverImage'
import { xmCarUIEle, xmCarUIFont } from '../../utils/bigScreen'
import isEqual from 'lodash.isequal'
import { ThemeContext } from '../../context/themeContext'
import { Touch } from '@xmly/rn-components'
import { TabItem } from '../../types/tab'
import { useAlbumLayout } from '../../context/AlbumlayoutContext'

type Props = {
  track: TrackT
  index: number
  tabData: TabItem
}

const TrackItem = ({ track, index, tabData }: Props) => {
  const theme = useContext(ThemeContext)
  const { albumItemWidth, albumItemMargin } = useAlbumLayout();

  if (!track) {
    return null
  }

  const handleJumpTrackPage = () => {}

  return (
    <Touch activeOpacity={1} onPress={handleJumpTrackPage}>
      <View style={[
        styles.container, 
        { 
          width: albumItemWidth > 0 ? albumItemWidth : xmCarUIEle(202.5),
          marginLeft: index === 0 ? 0 : (albumItemMargin || xmCarUIEle(28.5))
        }
      ]}>
        <CoverImage cover={track.image?.url} />
        <Text
          style={[styles.title, { color: theme.item_title_color, width: albumItemWidth > 0 ? albumItemWidth : undefined }]}
          numberOfLines={2}>
          {track.title}
        </Text>
      </View>
    </Touch>
  )
}

const styles = StyleSheet.create({
  container: {
    // 宽度和间距现在由useAlbumLayout提供
  },
  title: {
    marginTop: xmCarUIEle(10.7),
    fontSize: xmCarUIFont(29),
    lineHeight: xmCarUIEle(39.5),
    fontWeight: '500',
    fontFamily: 'source_hans_medium',
    color: '#444444',
  },
})
export default memo(TrackItem, isEqual)
