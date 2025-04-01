import React, { useContext } from 'react';
import { View, Image, Text, TouchableOpacity, StyleSheet } from 'react-native';
// import { useAudioPlayer } from '@/hooks/useAudioPlayer';
// import { AudioPlayerState } from '@/models/audioPlayer';
// import { Icon } from '@/components/Icon';
import { ThemeContext } from '../context/themeContext';
import album_icon_play from '../appImages/album_icon_play';
import album_icon_pause from '../appImages/album_icon_pause';
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIVSpace } from '../utils/bigScreen';
import PlayStatusContext, { PlaybackState } from '../context/playStatusContext';

interface MediaPreviewCardProps {
  imageUrl: string;
  title: string;
  playerId?: string;
  onPress: () => void;
  width?: number;
  height?: number;
}

export const MediaPreviewCard: React.FC<MediaPreviewCardProps> = ({
  imageUrl,
  title,
  playerId,
  onPress,
  width,
  height,
}) => {
  const theme = useContext(ThemeContext);
  // const { currentPlayingId, playerState } = useAudioPlayer();

  // const isCurrentPlaying = playerId && 
  //   currentPlayingId === playerId && 
  //   playerState === AudioPlayerState.PLAYING;
  
  // 由于isCurrentPlaying被注释，这里假设为false
  const playStatus = useContext(PlayStatusContext);
  
  return (
    <TouchableOpacity 
      onPress={onPress}
      style={[
        styles.container,
        { width: width || xmCarUIEle(166) }
      ]}
    >
      <View style={[styles.imageContainer, height ? { height } : {}]}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
        
        {/* 播放状态图标 */}
        {playStatus.state === PlaybackState.STATE_PLAYING && (playStatus.mediaInfo?.album_id === playerId?.toString() || playStatus.mediaInfo?.track_id === playerId?.toString()) ? (
          <Image
            source={album_icon_pause}
            style={styles.playIcon}
            resizeMode="cover"
          />
        ) : (
          <Image
            source={album_icon_play}
            style={styles.playIcon}
            resizeMode="cover"
          />
        )}
      </View>

      {/* 标题 */}
      <Text
        style={[
          styles.title,
          { color: theme.module_title_color }
        ]}
        numberOfLines={1}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  imageContainer: {
    width: xmCarUIEle(166),
    height: xmCarUIEle(166),
    borderRadius: xmCarUIEle(8),
    overflow: 'hidden',
    position: 'relative',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  playIcon: {
    position: 'absolute',
    left: xmCarUIHSpace(3),
    bottom: xmCarUIVSpace(3),
    width: xmCarUIEle(67),
    height: xmCarUIEle(67),
    resizeMode: 'stretch',
  },
  title: {
    fontSize: xmCarUIFont(24),
    marginTop: xmCarUIVSpace(16),
    width: xmCarUIEle(166),
  },
}); 