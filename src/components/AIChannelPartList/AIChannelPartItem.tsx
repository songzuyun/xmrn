import React, { memo, useCallback, useContext } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { xmCarUIFont, xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { ThemeContext } from '../../context/themeContext';
import useRNImage from '../../hooks/useRNImage';
import { PlayItem } from '../../context/PlayListContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import aiChannelEventReport from '../../aiChannelEventReport';

interface AIChannelPartItemProps {
  item: PlayItem;
  index: number;
}

const AIChannelPartItem: React.FC<AIChannelPartItemProps> = memo(({ item, index }) => {
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const theme = useContext(ThemeContext);
  const themeImages = useRNImage();

  const handlePartPress = useCallback(() => {
    console.log("airadio_create", "单条开始点播: " + item.mediaId)
    aiChannelEventReport.channelPlayList({
      trackId: item.mediaId,
      trackName: item.title || "",
      channelId: item.radio_id,
      positionNew: index,
      currPage: "AI电台-播放页",
      xmRequestId: ""
    })
    NativeRNAudioPlayer.playWithMediaId(item.mediaId);
  }, [item.mediaId]);

  return (
    <TouchableOpacity
      style={styles.itemContainer}
      onPress={handlePartPress}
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
});

const styles = StyleSheet.create({
  itemContainer: {
    flexDirection: 'row',
    height: xmCarUIFont(120),
    alignItems: 'center',
  },
  itemIndex: {
    width: xmCarUIFont(48),
    height: xmCarUIFont(48),
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontSize: xmCarUIFont(28),
    fontWeight: 'bold',
    color: '#2C2C3C',
    textAlign: 'center',
    lineHeight: xmCarUIFont(48),
  },
  playingIcon: {
    width: xmCarUIFont(32),
    height: xmCarUIFont(24),
    alignSelf: 'center',
  },
  title: {
    marginLeft: xmCarUIFont(16),
    fontSize: xmCarUIFont(28),
    color: '#2C2C3C',
    flex: 1,
    lineHeight: xmCarUIFont(120),
    textAlignVertical: 'center',
    paddingRight: xmCarUIFont(10),
  },
  selectedText: {
    color: '#FF4444',
  },
});

export default AIChannelPartItem; 