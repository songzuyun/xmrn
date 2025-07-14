import React, { useContext, useEffect, useMemo, useRef } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { xmCarUIShortSpace, xmCarUIEle } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { ThemeContext } from '../../context/themeContext';
import PlayStatusContext from '../../context/playStatusContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import MediaTypes from '../../constants/mediaTypes';
import { useNavigation } from '@react-navigation/native';
import { useCurrentRadioID } from '../../context/webSocketService';
import NativeLog from '../../specs/NativeLog';
import aiChannelEventReport from '../../aiChannelEventReport';
interface TitleHeaderProps {}

const AiPartTitleHeader: React.FC<TitleHeaderProps> = () => {
  const theme = useContext(ThemeContext);
  const playStatus = useContext(PlayStatusContext)
  const pageInfo = useContext(PlayerPageInfoContext)
  const currentRadioID = useCurrentRadioID()
  const navigation = useNavigation();
  const isFirstRender = useRef(true);


  const ai_title = useMemo(() => {
    return playStatus.mediaInfo?.ai_title || null;
  }, [playStatus.mediaInfo?.ai_title]);

  const cover = useMemo(() => {
    return playStatus.mediaInfo?.cover || null;
  }, [playStatus.mediaInfo?.cover]);

  const albumTitle = useMemo(() => {
    return pageInfo.pageInfo.albumTitle || null;
  }, [pageInfo.pageInfo.albumTitle]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      NativeLog.d('AiPartTitleHeader', '第一次进入')
      return;
    }

    if (playStatus.mediaInfo?.kind !== MediaTypes.TYPE_AI) {
      NativeLog.d('AiPartTitleHeader', '双端流转退出AI播放页')
      navigation.goBack();
    }
  }, [playStatus.mediaInfo?.kind, navigation]);


  useEffect(() => {
    if (playStatus.mediaInfo?.ai_title && 
        pageInfo.pageInfo.albumMediaId && 
        pageInfo.pageInfo.albumTitle && 
        playStatus.mediaInfo?.radio_id &&
        playStatus.mediaInfo?.radio_id == currentRadioID) {
          aiChannelEventReport.channelAiPartTitleHeader({ 
            trackId: playStatus.mediaInfo?.track_id || '',
            trackName: playStatus.mediaInfo?.ai_title || '',
            albumId: pageInfo.pageInfo.albumMediaId || '',
            albumName: pageInfo.pageInfo.albumTitle || '',
            channelId: playStatus.mediaInfo?.radio_id || '',
            currPage: "AI电台-播放页",
            xmRequestId: ""
          });
    }
  }, [playStatus.mediaInfo?.track_id, playStatus.mediaInfo?.ai_title, pageInfo.pageInfo.albumMediaId, pageInfo.pageInfo.albumTitle, playStatus.mediaInfo?.radio_id]);

  if (ai_title == null || cover == null || albumTitle == null || playStatus.mediaInfo?.kind != MediaTypes.TYPE_AI || currentRadioID != playStatus.mediaInfo?.radio_id) {
      return null
  }

  NativeLog.d("AiPartTitleHeader-albumTitle, albumTitle: ", 
    pageInfo.pageInfo.albumTitle 
    + ", kind: " + playStatus.mediaInfo?.kind
    + ", currentRadioID: " + currentRadioID
    + ", playstatus radioid: " + playStatus.mediaInfo?.radio_id
  )
  
  return (
    <View style={styles.container}>
      <Image 
        source={{ uri: cover }} 
        style={styles.image}
        resizeMode='stretch'
      />
      <View style={styles.textContainer}>
        <GlobalText 
          style={[styles.title, {color: theme.aichannel_player_banner_title_color}]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >{playStatus.mediaInfo?.ai_title}</GlobalText>
        <GlobalText style={[styles.subtitle, {color: theme.aichannel_player_banner_subtitle_color}]}>{pageInfo.pageInfo.albumTitle}</GlobalText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: xmCarUIEle(148),
  },
  image: {
    width: xmCarUIShortSpace(88),
    height: xmCarUIShortSpace(88),
    borderRadius: xmCarUIShortSpace(6),
  },
  textContainer: {
    marginLeft: xmCarUIEle(24),
    justifyContent: 'center',
  },
  title: {
    fontSize: xmCarUIShortSpace(36),
    color: '#2C2C3C',
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: xmCarUIShortSpace(24),
    color: '#2C2C3C',
    marginTop: xmCarUIShortSpace(4),
  },
});

export default AiPartTitleHeader; 