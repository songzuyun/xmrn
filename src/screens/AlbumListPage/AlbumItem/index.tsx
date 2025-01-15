import { Image, NativeModules, StyleSheet, Text, View } from 'react-native'
import React, { useContext } from 'react'
import { AlbumT } from '../../../types/tabContent'
import {
  xmUIEle,
  xmUIFont,
  xmUIHSpace,
  xmUIVSpace,
} from '../../../utils/bigScreen'
import icon_play2 from '../../../appImages/icon_play2'
import { numberToString } from '@xmly/rn-utils'
import { ThemeContext } from '../../../context/themeContext'
import { Touch } from '@xmly/rn-components'

type Props = {
  album: AlbumT
}

const AlbumItem = ({ album }: Props) => {
  const theme = useContext(ThemeContext)

  const handlePress = () => {
    NativeModules.Page.start(
      `tingcar://open?msg_type=album&album_id=${album.id}`,
    )
  }
  return (
    <Touch
      style={styles.touchContainer}
      activeOpacity={1}
      onPress={handlePress}>
      <View style={styles.container}>
        <Image style={styles.cover} source={{ uri: album.cover.middle.url }} />
        <View style={styles.infoWrapper}>
          <Text
            style={[styles.title, { color: theme.album_page_title_color }]}
            numberOfLines={1}>
            {album.title}
          </Text>
          <View style={styles.subTitleWrapper}>
            <Image style={styles.playIcon} source={icon_play2} />
            <Text
              style={[
                styles.subTitle,
                { color: theme.album_page_sub_title_color },
              ]}
              numberOfLines={1}>
              {numberToString(album.play_count)}
            </Text>
          </View>
        </View>
      </View>
    </Touch>
  )
}

export default AlbumItem

const styles = StyleSheet.create({
  touchContainer: {
    flex: 1,
    marginHorizontal: xmUIHSpace(30),
    marginBottom: xmUIVSpace(86),
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cover: {
    width: xmUIEle(154),
    height: xmUIEle(154),
    borderRadius: xmUIEle(12),
    marginRight: xmUIHSpace(24),
  },
  infoWrapper: {
    flex: 1,
  },
  title: {
    fontSize: xmUIFont(34),
    fontWeight: '500',
    marginBottom: xmUIVSpace(20),
  },
  subTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playIcon: {
    width: xmUIEle(24),
    height: xmUIEle(24),
    marginRight: xmUIHSpace(8),
  },
  subTitle: {
    flex: 1,
    fontSize: xmUIFont(26),
  },
})
