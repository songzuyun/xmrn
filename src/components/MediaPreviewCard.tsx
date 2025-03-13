import React, { useContext } from 'react';
import { View, Image, Text, TouchableOpacity, StyleSheet } from 'react-native';
// import { useAudioPlayer } from '@/hooks/useAudioPlayer';
// import { AudioPlayerState } from '@/models/audioPlayer';
// import { Icon } from '@/components/Icon';
import { ThemeContext } from '../context/themeContext';
import album_icon_play from '../appImages/album_icon_play';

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
  const isPlaying = false;

  return (
    <TouchableOpacity 
      onPress={onPress}
      style={[
        styles.container,
        { width }
      ]}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
        
        {/* 播放状态图标 */}
        <Image
          source={album_icon_play}
          style={styles.playIcon}
          resizeMode="cover"
        />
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
    width: 166,
    height: 166,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  playIcon: {
    position: 'absolute',
    left: 3,
    bottom: 3,
    width: 67,
    height: 67,
    resizeMode: 'stretch',
  },
  title: {
    fontSize: 24,
    marginTop: 16,
    width: 166,
  },
}); 