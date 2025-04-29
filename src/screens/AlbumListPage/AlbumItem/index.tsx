import {Image, NativeModules, StyleSheet, Text, View} from 'react-native'
import React, { useContext } from 'react'
import { AlbumT } from '../../../types/tabContent'
import {
  xmCarUIEle,
  xmCarUIFont,
  xmCarUIHSpace,
  xmCarUIVSpace,
} from '../../../utils/bigScreen'
import icon_play2 from '../../../appImages/icon_play2'
import { numberToString } from '@xmly/rn-utils'
import { ThemeContext } from '../../../context/themeContext'
import { Touch } from '@xmly/rn-components'
import { useNavigation } from '@react-navigation/native'
import { RootNavigationProps } from '../../../routes/type'

type Props = {
  album: AlbumT
}

const AlbumItem = ({ album }: Props) => {
  const theme = useContext(ThemeContext)
  const navigation = useNavigation<RootNavigationProps>()

  const handlePress = () => {
    // navigation.navigate('AlbumDetailPage', {
    //   title: album.title,
    //   albumId: album.id,
    // })
    let url = `tingcar://open?msg_type=album&album_id=${album.id}`
    if (album.play_source !== null) {
      url += `&play_source=${album.play_source}`
    }
    NativeModules.Page.start(
        url,
    )
  }
  return (
    <Touch
      style={styles.touchContainer}
      activeOpacity={1}
      onPress={handlePress}>
      <View style={styles.container}>
        <Image style={styles.cover} source={{ uri: album.cover.large.url }} />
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
    marginHorizontal: xmCarUIHSpace(30),
    marginBottom: xmCarUIVSpace(86),
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cover: {
    width: xmCarUIEle(154),
    height: xmCarUIEle(154),
    borderRadius: xmCarUIEle(12),
    marginRight: xmCarUIHSpace(24),
  },
  infoWrapper: {
    flex: 1,
  },
  title: {
    fontSize: xmCarUIFont(34),
    fontWeight: '500',
    marginBottom: xmCarUIVSpace(20),
  },
  subTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playIcon: {
    width: xmCarUIEle(24),
    height: xmCarUIEle(24),
    marginRight: xmCarUIHSpace(8),
  },
  subTitle: {
    flex: 1,
    fontSize: xmCarUIFont(26),
  },
})
