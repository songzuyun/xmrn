import React, { useContext } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { xmCarUIShortSpace, xmCarUIEle } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { ThemeContext } from '../../context/themeContext';
import PlayStatusContext from '../../context/playStatusContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';

interface TitleHeaderProps {}

const AiPartTitleHeader: React.FC<TitleHeaderProps> = () => {
  const theme = useContext(ThemeContext);
  const playStatus = useContext(PlayStatusContext)
  const pageInfo = useContext(PlayerPageInfoContext)

  

  if (playStatus.mediaInfo?.ai_title == null || playStatus.mediaInfo?.cover == null || pageInfo.pageInfo.albumTitle == null) {
      return null
  }
  
  return (
    <View style={styles.container}>
      <Image 
        source={{ uri: playStatus.mediaInfo.cover }} 
        style={styles.image}
        resizeMode="cover"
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
    marginBottom: xmCarUIShortSpace(16),
  },
  subtitle: {
    fontSize: xmCarUIShortSpace(24),
    color: '#2C2C3C',
  },
});

export default AiPartTitleHeader; 