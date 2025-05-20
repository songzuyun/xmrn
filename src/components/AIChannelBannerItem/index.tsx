import React, { memo, useContext } from 'react';
import { View, StyleSheet, Image, Animated, TouchableOpacity, ImageSourcePropType, ImageBackground } from 'react-native';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { AIChannelItem } from '../../models/AIChannel';
import useRNImage from '../../hooks/useRNImage';
import { ThemeContext } from '../../context/themeContext';

interface ChannelItemProps {
  item: AIChannelItem;
  onAddPress?: () => void;
  backgroundImage?: ImageSourcePropType;
}

const ChannelItem: React.FC<ChannelItemProps> = memo(({ 
  item, 
  onAddPress,
  backgroundImage,
}) => {

  const theme = useContext(ThemeContext);
  const themeImages = useRNImage() 

  const renderContent = () => (
    <View style={[styles.channelBgContainer, {paddingHorizontal: backgroundImage ? xmCarUIEle(48) : 0}]}>
      <View style={[styles.channelItem, {backgroundColor: theme.aichannel_banner_item_bg_color}]}>
        <Image 
          source={{ uri: item.cover }} 
          style={styles.channelImage} 
          resizeMode="cover" 
        />
        <View style={styles.contentContainer}>
          <View style={styles.textContainer}>
            <GlobalText style={[styles.channelTitle, {color: theme.aichannel_player_banner_title_color}]}>{item.title}</GlobalText>
            <GlobalText style={[styles.channelDescription, {color: theme.aichannel_player_banner_subtitle_color}]}>{item.tag}</GlobalText>
          </View>
          {item.type === 'official' && (
            <TouchableOpacity style={styles.addButtonContainer} onPress={onAddPress}>
              <Image
                source={item.subscribe ? themeImages.ic_aichannel_followed : themeImages.ic_aichannel_follow}
                style={styles.addButton}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.animatedView}>
        <ImageBackground 
          source={backgroundImage ? backgroundImage : {}}
          style={styles.backgroundImage}
          resizeMode="stretch"
        >
          {renderContent()}
        </ImageBackground>
    </View>
  );
});

const styles = StyleSheet.create({
  animatedView: {
    height: xmCarUIShortSpace(336),
    overflow: 'hidden',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  channelBgContainer: {
    flex: 1,
    width: '100%',
    height: xmCarUIShortSpace(336),
    paddingHorizontal: xmCarUIEle(38),
    paddingVertical: xmCarUIShortSpace(50),
  },
  channelItem: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: xmCarUIEle(16),
    paddingRight: xmCarUIEle(56),
  },
  channelImage: {
    width: xmCarUIShortSpace(180),
    height: xmCarUIShortSpace(180),
    borderRadius: xmCarUIEle(6),
  },
  contentContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: xmCarUIEle(44),
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  channelTitle: {
    fontSize: xmCarUIShortSpace(44),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: xmCarUIShortSpace(32),
  },
  channelDescription: {
    fontSize: xmCarUIShortSpace(28),
    color: '#666',
  },
  addButtonContainer: {
    width: xmCarUIShortSpace(80),
    height: xmCarUIShortSpace(80),
    justifyContent: 'center',
  },
  addButton: {
    width: xmCarUIShortSpace(80),
    height: xmCarUIShortSpace(80),
    justifyContent: 'center',
  },
});

export default ChannelItem; 