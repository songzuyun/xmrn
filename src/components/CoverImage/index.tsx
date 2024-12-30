import React, { memo, useContext } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { FastImage } from '@xmly/rn-components'
import LinearGradient from 'react-native-linear-gradient'
import isEqual from 'lodash.isequal'
import { numberToString } from '@xmly/rn-utils'
import { xmUIEle, xmUIFont, xmUIHSpace } from '../../utils/bigScreen'
import { Tag } from '../../types/tabContent'
import useApp from '../../hooks/useApp'
import { ThemeContext } from '../../context/themeContext'
import icon_cover_light from '../../appImages/icon_cover_light'
import icon_play from '../../appImages/icon_play'
import default_album_cover_light from '../../appImages/default_album_cover_light'
import default_album_cover_dark from '../../appImages/default_album_cover_dark'

type Props = {
  cover?: string
  playCount?: number
  tags?: Tag[] | null | undefined
  withLineGradient?: boolean
  colors?: string[]
  renderImageInnerContent?: () => JSX.Element | null
}

const CoverImage = ({
  cover,
  playCount,
  tags,
  withLineGradient,
  colors,
  renderImageInnerContent,
}: Props) => {
  const theme = useContext(ThemeContext)
  const { isDarkMode } = useApp()

  const defaultSource = isDarkMode
    ? default_album_cover_dark
    : default_album_cover_light

  const renderTag = () => {
    if (tags && tags.length > 0) {
      const width = (tags[0].height / tags[0].width) * xmUIEle(30)
      const height = xmUIEle(30)
      return (
        <View style={styles.tagWrapper}>
          <FastImage
            style={[styles.tagCover, { width, height }]}
            source={{ uri: tags[0].url }}
            imgWidth={width}
            imgHeight={height}
          />
        </View>
      )
    } else {
      return null
    }
  }
  return (
    <View style={styles.container}>
      <View style={styles.coverContent}>
        {withLineGradient && colors && colors.length > 0 ? (
          <LinearGradient style={styles.cover} colors={colors} />
        ) : (
          <FastImage
            style={styles.cover}
            source={{ uri: cover }}
            imgWidth={xmUIEle(180)}
            imgHeight={xmUIEle(180)}
          />
        )}
        <View style={styles.innerContent}>
          {typeof renderImageInnerContent === 'function'
            ? renderImageInnerContent()
            : null}
        </View>
      </View>
      <Image
        style={[styles.coverMask, { tintColor: theme.cover_mask_color }]}
        source={icon_cover_light}
      />
      {playCount ? (
        <View style={styles.playCountWrapper}>
          <Image style={styles.playIcon} source={icon_play} />
          <Text style={styles.label}>{numberToString(playCount)}</Text>
        </View>
      ) : null}
      {renderTag()}
    </View>
  )
}

export default memo(CoverImage, isEqual)

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: xmUIEle(202.5),
    height: xmUIEle(180),
  },
  coverContent: {
    width: xmUIEle(180),
    height: xmUIEle(180),
  },
  cover: {
    width: xmUIEle(180),
    height: xmUIEle(180),
    borderRadius: xmUIEle(4),
    overflow: 'hidden',
  },
  innerContent: {
    position: 'absolute',
    width: xmUIEle(180),
    height: xmUIEle(180),
  },
  coverMask: {
    position: 'absolute',
    width: xmUIEle(34),
    height: xmUIEle(154),
    right: xmUIEle(0),
    top: xmUIEle((180 - 154) / 2),
    zIndex: 1,
    tintColor: 'rgba(141, 141, 145, 0.2)',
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
    fontFamily: 'HarmonyOS_Sans_SC',
    lineHeight: xmUIEle(27),
    color: '#FFFFFF',
  },
  tagWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  tagCover: {
    borderTopLeftRadius: xmUIEle(4),
    overflow: 'hidden',
  },
})
