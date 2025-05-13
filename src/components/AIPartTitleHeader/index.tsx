import React, { useContext } from 'react';
import { View, Image, StyleSheet, ImageSourcePropType } from 'react-native';
import { xmCarUIShortSpace, xmCarUIEle } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { ThemeContext } from '../../context/themeContext';

interface TitleHeaderProps {
  image: ImageSourcePropType;
  title: string;
  subtitle: string;
}

const AiPartTitleHeader: React.FC<TitleHeaderProps> = ({ image, title, subtitle }) => {
  const theme = useContext(ThemeContext);
  return (
    <View style={styles.container}>
      <Image 
        source={image} 
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.textContainer}>
        <GlobalText style={[styles.title, {color: theme.aichannel_player_banner_title_color}]}>{title}</GlobalText>
        <GlobalText style={[styles.subtitle, {color: theme.aichannel_player_banner_subtitle_color}]}>{subtitle}</GlobalText>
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