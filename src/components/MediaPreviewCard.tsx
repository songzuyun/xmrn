import React, { useContext, useState } from 'react';
import { View, Image, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { BetterImage, FastImage } from '@xmly/rn-components';
// import { useAudioPlayer } from '@/hooks/useAudioPlayer';
// import { AudioPlayerState } from '@/models/audioPlayer';
// import { Icon } from '@/components/Icon';
import { ThemeContext } from '../context/themeContext';
import album_icon_play from '../appImages/album_icon_play';
import album_icon_pause from '../appImages/album_icon_pause';
// import default_album_cover_light from '../appImages/default_album_cover_light';
// import default_album_cover_dark from '../appImages/default_album_cover_dark';
import useApp from '../hooks/useApp';
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIVSpace } from '../utils/bigScreen';
import PlayStatusContext, { PlaybackState } from '../context/playStatusContext';
import GlobalText from './GlobalText';
import useRNImage from '../hooks/useRNImage';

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
  const { isDarkMode } = useApp();
  const [isLoaded, setIsLoaded] = useState(false);
  // const { currentPlayingId, playerState } = useAudioPlayer();

  // const isCurrentPlaying = playerId && 
  //   currentPlayingId === playerId && 
  //   playerState === AudioPlayerState.PLAYING;
  
  // 由于isCurrentPlaying被注释，这里假设为false
  console.log('MediaPreviewCard title', title)
  const playStatus = useContext(PlayStatusContext);
  
  const { default_album_cover: defaultSource } = useRNImage();
  
  // 图片加载完成回调
  const handleLoadEnd = () => {
    setIsLoaded(true);
  };
  
  // 图片开始加载回调
  const handleLoadStart = () => {
    setIsLoaded(false);
  };
  
  // 图片加载错误处理
  const handleImageError = () => {
    console.log('MediaPreviewCard图片加载失败:', imageUrl);
  };
  
  // 判断当前媒体是否正在播放
  const isCurrentPlaying = React.useMemo(() => {
    if (!playerId || !playStatus || playStatus.state !== PlaybackState.STATE_PLAYING) {
      return false;
    }
    
    if (!playStatus.mediaInfo) {
      return false;
    }
    
    const albumIdMatch = playStatus.mediaInfo.album_id === playerId.toString();
    const trackIdMatch = playStatus.mediaInfo.track_id === playerId.toString();
    
    return albumIdMatch || trackIdMatch;
  }, [playerId, playStatus]);
  
  // 防止title为undefined或null时导致的渲染错误
  const safeTitle = title || '';
  
  return (
    <TouchableOpacity 
      onPress={onPress}
      activeOpacity={1}
      style={[
        styles.container,
        { width: width || xmCarUIEle(166) }
      ]}
    >
      <View style={[styles.imageContainer, height ? { height } : {}]}>
        {/* 底层默认图片 */}
        <FastImage
          source={defaultSource}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
        
        {/* 上层实际图片 */}
        {imageUrl ? (
          <FastImage
            source={{ uri: imageUrl }}
            style={[
              styles.backgroundImage,
              { position: 'absolute' }
            ]}
            resizeMode="cover"
            onLoadEnd={handleLoadEnd}
            onLoadStart={handleLoadStart}
            onError={handleImageError}
          />
        ) : null}
        
        {/* 播放状态图标 */}
        <Image
          source={isCurrentPlaying ? album_icon_pause : album_icon_play}
          style={styles.playIcon}
          resizeMode="cover"
        />
      </View>

      {/* 标题 */}
      <GlobalText
        style={[
          styles.title,
          { color: theme.listColor }
        ]}
        numberOfLines={2}
      >
        {safeTitle}
      </GlobalText>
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
    left: xmCarUIHSpace(4),
    bottom: xmCarUIVSpace(0),
    width: xmCarUIEle(64),
    height: xmCarUIEle(64),
    resizeMode: 'cover',
  },
  title: {
    fontSize: xmCarUIFont(28),
    lineHeight: xmCarUIFont(36),
    marginTop: xmCarUIVSpace(16),
    width: xmCarUIEle(166),
  },
}); 