import React, { memo, useEffect, useRef, useState, useCallback, useContext } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, FlatList, NativeModules } from 'react-native';
import { xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { AI_CHANNEL_STATUS, useWebSocket } from '../../context/webSocketService';
import { ThemeContext } from '../../context/themeContext';
import useRNImage from '../../hooks/useRNImage';
import PlayListContext, { PlayItem } from '../../context/PlayListContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import LottieView from 'lottie-react-native';
/**
 * A numbered list component that displays AI channel parts with selection support
 */
const AIChannelPartList: React.FC = () => {
  // const [selectedPartId, setSelectedPartId] = useState<string>();
  const { aiChannelInfoStatus } = useWebSocket();
  const { playList } = useContext(PlayListContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const theme = useContext(ThemeContext)
  const themeImages = useRNImage()

  console.log("ai_part_list", "列表 开始渲染")

  const handlePartPress = useCallback((item: PlayItem) => {
      NativeModules.RNAudioPlayer.playWithMediaId(item.mediaId);
  }, []);

  if (aiChannelInfoStatus == AI_CHANNEL_STATUS.LOADING) {
    console.log('airadio_create', "AIChannelPlayerInfo 是否正在加载中。。。: " + aiChannelInfoStatus);
    return (
      <View style={styles.loadingContainer}>
        <LottieView
          source={require('../../assets/animations/aichannel_partlist.json')}
          autoPlay
          loop
          resizeMode="contain"
        />
      </View>
    );
  }

  console.log("AIChannelPartList", "playList: " + JSON.stringify(playList));
  const renderItem = ({ item, index }: { item: PlayItem; index: number }) => (
    <TouchableOpacity
      style={[
        styles.itemContainer,
      ]}
      onPress={() => handlePartPress(item)}
    >
      <View style={styles.itemIndex}>
        {pageInfo.mediaId === item.mediaId ? (
          <Image 
            source={themeImages.ic_aichannel_item_playing}
            style={styles.playingIcon}
          />
        ) : (
          <GlobalText style={[styles.number, {color: theme.aichannel_player_list_number_color}]}>
            {index + 1}
          </GlobalText>
        )}
      </View>

      <GlobalText 
        style={[
          styles.title,
          {color: theme.aichannel_player_list_title_color},
          pageInfo.mediaId === item.mediaId && styles.selectedText
        ]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {item.title}
      </GlobalText>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container]}>
      <FlatList
        data={playList}
        renderItem={renderItem}
        keyExtractor={item => item.mediaId}
        style={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: xmCarUIShortSpace(35),
    color: '#2C2C3C',
  },
  listContainer: {
    flex: 1,
  },
  itemContainer: {
    flexDirection: 'row',
    height: xmCarUIShortSpace(120),
    alignItems: 'center',
  },
  itemIndex: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontSize: xmCarUIShortFont(28),
    fontWeight: '500',
    color: '#2C2C3C',
    textAlign: 'center',
    lineHeight: xmCarUIShortSpace(48),
  },
  playingIcon: {
    width: xmCarUIShortSpace(32),
    height: xmCarUIShortSpace(24),
    alignSelf: 'center',
  },
  title: {
    marginLeft: xmCarUIShortSpace(16),
    fontSize: xmCarUIShortFont(28),
    color: '#2C2C3C',
    flex: 1,
    lineHeight: xmCarUIShortSpace(120),
    textAlignVertical: 'center',
  },
  selectedText: {
    color: '#FF4444',
  },
});

export default memo(AIChannelPartList); 