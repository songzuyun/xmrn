import { View, StyleSheet, Text, NativeModules } from 'react-native'
import React, { memo, useContext } from 'react'
import { TrackT } from '../../types/tabContent'
import CoverImage from '../CoverImage'
import { xmUIEle, xmUIFont } from '../../utils/bigScreen'
import isEqual from 'lodash.isequal'
import { ThemeContext } from '../../context/themeContext'
import { Touch } from '@xmly/rn-components'
import { TabItem } from '../../types/tab'

type Props = {
  track: TrackT
  index: number
  tabData: TabItem
}

const TrackItem = ({ track, index, tabData }: Props) => {
  const theme = useContext(ThemeContext)
  if (!track) {
    return null
  }

  const handleJumpTrackPage = () => {}

  return (
    <Touch activeOpacity={1} onPress={handleJumpTrackPage}>
      <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
        <CoverImage cover={track.image?.url} />
        <Text
          style={[styles.title, { color: theme.item_title_color }]}
          numberOfLines={2}>
          {track.title}
        </Text>
      </View>
    </Touch>
  )
}

const styles = StyleSheet.create({
  container: {
    width: xmUIEle(202.5),
    marginLeft: xmUIEle(28.5),
  },
  title: {
    marginTop: xmUIEle(10.7),
    fontSize: xmUIFont(29),
    lineHeight: xmUIEle(39.5),
    fontWeight: '500',
    fontFamily: 'HarmonyOS_Sans_SC',
    color: '#444444',
  },
})
export default memo(TrackItem, isEqual)
