import React, { useContext, useEffect, useRef } from 'react';
import { View, Image, StyleSheet, NativeModules } from 'react-native';
import { xmCarUIShortSpace, xmCarUIEle } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { ThemeContext } from '../../context/themeContext';
import PlayStatusContext, { PlaybackState } from '../../context/playStatusContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import MediaTypes from '../../constants/mediaTypes';
import { useNavigation } from '@react-navigation/native';

interface TitleHeaderProps {}

const AiPartTitleHeader: React.FC<TitleHeaderProps> = () => {
  const theme = useContext(ThemeContext);
  const playStatus = useContext(PlayStatusContext)
  const pageInfo = useContext(PlayerPageInfoContext)
  const navigation = useNavigation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      NativeModules.Log.d('AiPartTitleHeader', '第一次进入')
      return;
    }

    if (playStatus.mediaInfo?.kind !== MediaTypes.TYPE_AI) {
      NativeModules.Log.d('AiPartTitleHeader', '双端流转退出AI播放页')
      navigation.goBack();
    }
  }, [playStatus.mediaInfo?.kind, navigation]);

  if (playStatus.mediaInfo?.ai_title == null || playStatus.mediaInfo?.cover == null || pageInfo.pageInfo.albumTitle == null) {
      return null
  }
  
  return (
    <View style={styles.container}>
      <Image 
        source={{ uri: playStatus.mediaInfo.cover }} 
        style={styles.image}
        resizeMode='stretch'
      />
      <View style={styles.textContainer}>
        <GlobalText 
          style={[styles.title, {color: theme.aichannel_player_banner_title_color}]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >{playStatus.mediaInfo?.ai_title}</GlobalText>
        <GlobalText style={[styles.subtitle, {color: theme.aichannel_player_banner_subtitle_color}]}>来自专辑: {pageInfo.pageInfo.albumTitle}</GlobalText>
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