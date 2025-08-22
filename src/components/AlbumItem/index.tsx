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
import { useNavigation } from "@react-navigation/native";
import { RootNavigationProps } from "../../routes/type";
import eventNewReport from '../../eventReport/eventNewReport'
import { safetyToString } from '@xmly/rn-utils'

type Props = {
  album?: AlbumT
  index: number
  withRankNumber?: boolean
  handleClickEventReport?: () => void
  handleExpoEventReport?: () => void
  moduleId?: string
  moduleName?: string
}

const AlbumItem = ({
  album,
  index,
  withRankNumber,
  handleClickEventReport,
  moduleId = '', 
  moduleName = ''
}: Props) => {
  const theme = useContext(ThemeContext)
  const navigation = useNavigation<RootNavigationProps>()
  const { albumItemWidth, albumItemMargin } = useAlbumLayout();
  if (!album) {
    return null
  }

  const handleJumpAlbumPage = () => {
    navigation.navigate('AlbumDetailPage', {
      title: album.title,
      albumId: album.album_id
    })
    // if (
    //   handleClickEventReport &&
    //   typeof handleClickEventReport === 'function'
    // ) {
    //   handleClickEventReport()
    // }
    eventNewReport.recommendPageItemClick({ cardId: moduleId, cardName: moduleName, albumName: album.title, albumId: safetyToString(album.album_id)})
  }

  const handleExpo = () => {
    eventNewReport.recommendPageItemExpo({ cardId: moduleId, cardName: moduleName, albumName: album.title, albumId: safetyToString(album.album_id)})
  }

  return (
    <Touch activeOpacity={1} onPress={handleJumpAlbumPage}>
      <View style={[styles.container, index === 0 ? { marginLeft: 0 } : { marginLeft: albumItemMargin }]} onLayout={handleExpo}>
        <CoverImage
          cover={album.img}
          playCount={album.play_count}
          tags={album.subscript_configs}
          withRankNumber={withRankNumber}
          playerId={album.album_id.toString()}
          rankNumber={index + 1}
          payType={album.pay_type}
        />
        <GlobalText
          style={[styles.title, { color: theme.item_title_color, width: albumItemWidth }]}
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
    fontSize: xmCarUIFont(28),
    lineHeight: xmCarUIFont(34),
    fontWeight: '500',
    color: '#ff131313',
  },
})
export default memo(AlbumItem, isEqual)
