import { Image, StyleSheet, Text, View } from 'react-native'
import React, { memo } from 'react'
import icon_cover_light from '../../appImages/icon_cover_light'
import { xmUIEle, xmUIFont, xmUIHSpace } from '../../utils/bigScreen'
import icon_play from '../../appImages/icon_play'
import { numberToString } from '@xmly/rn-utils'
import { Tag } from '../../types/tabContent'
import isEqual from 'lodash.isequal'

type Props = {
  cover: string
  playCount?: number
  tags?: Tag[] | null | undefined
}

const CoverImage = ({ cover, playCount, tags }: Props) => {
  return (
    <View style={styles.coverWrapper}>
      <Image style={styles.cover} source={{ uri: cover }} />
      <Image style={styles.coverMask} source={icon_cover_light} />
      {playCount ? (
        <View style={styles.playCountWrapper}>
          <Image style={styles.playIcon} source={icon_play} />
          <Text style={styles.label}>{numberToString(playCount)}</Text>
        </View>
      ) : null}
      {tags && tags.length > 0 ? (
        <View style={styles.tagWrapper}>
          <Image
            style={[
              styles.tagCover,
              { width: (tags[0].height / tags[0].width) * xmUIEle(30) },
            ]}
            source={{ uri: tags[0].url }}
          />
        </View>
      ) : null}
    </View>
  )
}

export default memo(CoverImage, isEqual)

const styles = StyleSheet.create({
  coverWrapper: {
    position: 'relative',
    width: xmUIEle(202.5),
    height: xmUIEle(180),
  },
  cover: {
    width: xmUIEle(180),
    height: xmUIEle(180),
    borderRadius: xmUIEle(4),
    overflow: 'hidden',
  },
  coverMask: {
    position: 'absolute',
    width: xmUIEle(34),
    height: xmUIEle(154),
    right: xmUIEle(0),
    top: xmUIEle((180 - 154) / 2),
    zIndex: 1,
    tintColor: '#d3d7d8',
  },
  playCountWrapper: {
    flexDirection: 'row',
    position: 'absolute',
    left: xmUIEle(11),
    bottom: xmUIEle(16),
    alignItems: 'center',
    paddingHorizontal: xmUIEle(10),
    paddingVertical: xmUIEle(4),
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: xmUIEle(100),
    overflow: 'hidden',
    zIndex: 1,
  },
  playIcon: {
    width: xmUIEle(18.7),
    height: xmUIEle(18.7),
    marginRight: xmUIHSpace(2),
  },
  label: {
    fontSize: xmUIFont(20.78),
    fontWeight: '500',
    lineHeight: xmUIEle(27),
    color: '#FFFFFF',
  },
  tagWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  tagCover: {
    height: xmUIEle(30),
    borderTopLeftRadius: xmUIEle(4),
    overflow: 'hidden',
  },
})
