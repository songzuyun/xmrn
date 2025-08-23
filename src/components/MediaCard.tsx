import React, { useContext, useState, useEffect } from 'react';
import { View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { FastImage } from '@xmly/rn-components';
import { ThemeContext } from '../context/themeContext';
import PlayStatusContext, { PlaybackState } from '../context/playStatusContext';
import album_icon_play from '../appImages/album_icon_play';
import album_icon_pause from '../appImages/album_icon_pause';
import listen_history_tag from '../appImages/listen_history_tag';
import { RNImageContext } from '../context/RNImageContext';
import useApp from '../hooks/useApp';
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIVSpace } from '../utils/bigScreen';
import GlobalText from './GlobalText';
import { useNavigation } from '@react-navigation/native';
import NativeRNAudioPlayer from '../specs/NativeRNAudioPlayer';
import { RootNavigationProps } from '../routes/type';
import eventNewReport from '../eventReport/eventNewReport'
import { safetyToString } from '@xmly/rn-utils'

interface MediaCardProps {
  track: any;
  activeOpacity?: number;
  moduleId?: string
  moduleName?: string
}

const MediaCard: React.FC<MediaCardProps> = ({
  track,
  activeOpacity = 0.7,
  moduleId = '',
  moduleName = ''
}) => {
  const theme = useContext(ThemeContext);
  const playStatus = useContext(PlayStatusContext);
  const themeImage = useContext(RNImageContext);
  const { isDarkMode } = useApp();
  const navigation = useNavigation<RootNavigationProps>();
  const defaultSource = themeImage?.default_album_cover;
  console.log('defaultSource = ', defaultSource)
  const imageUrl = track.img || '';
  const title = track.title || '';
  const displayedAlbumTitle = track.album_title || '';
  const duration = formatDuration(track.duration || 0);
  const playerId = String(track.source_id || '');

  // 计算是否是当前播放的曲目
  const isCurrentMedia = playerId &&
    (playStatus.mediaInfo?.album_id === playerId.toString() ||
      playStatus.mediaInfo?.track_id === playerId.toString());

  const isPlaying = isCurrentMedia && playStatus.state === PlaybackState.STATE_PLAYING;

  // 添加 useEffect 监听播放状态变化
  useEffect(() => {
    if (playerId) {
      // console.log(`曲目ID: ${playerId}, 当前状态: ${isPlaying ? '播放' : '暂停'}, isCurrentMedia: ${isCurrentMedia}`)
    }
  }, [playerId, playStatus.state, isCurrentMedia]);

  // 格式化音频时长
  function formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    const finalMinutes = remainingSeconds >= 30 ? minutes + 1 : minutes;
    return `${finalMinutes}分钟`;
  }

  // 处理点击事件
  const handlePress = () => {
    if (track && track.album_id) {
      console.log('handlePress title = ' + track.title)
      const trackId = String(track.source_id)
      // NativeRNAudioPlayer.playWithTrack(trackId, String(track.album_id), track.play_source || null)
      // navigation.navigate('PlayPage', { trackId: trackId, from: '声音听单' })
      navigation.navigate('AlbumDetailPage', {
        title: '',
        albumId: track.album_id
      })
      eventNewReport.recommendPageItemClick({ cardId: moduleId, cardName: moduleName, trackName: track.title, trackId: safetyToString(track.source_id) })
    }
  };

  const handleExpo = () => {
    eventNewReport.recommendPageItemExpo({ cardId: moduleId, cardName: moduleName, trackName: track.title, trackId: safetyToString(track.source_id) })
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={styles.container}
      activeOpacity={activeOpacity}
      onLayout={handleExpo}
    >
      {/* 封面图 */}
      <View style={styles.coverContainer}>
        {/* 底层默认图片 */}
        {/* <FastImage
          source={defaultSource as any}
          style={styles.coverImage}
          resizeMode="cover"
        /> */}

        {/* 上层实际图片 */}
        {imageUrl && (
          <Image
            source={{ uri: imageUrl }}
            style={styles.coverImage}
            resizeMode="cover"
            onError={() => console.log('MediaCard图片加载失败:', imageUrl)}
          />
        )}

        {/* 播放状态图标 */}
        <Image
          source={isPlaying ? album_icon_pause : album_icon_play}
          style={styles.playIcon}
          resizeMode="cover"
        />
      </View>

      <View style={styles.contentContainer}>
        {/* 声音标题 */}
        <GlobalText
          style={[
            styles.title,
            { color: theme.titleColor }
          ]}
          numberOfLines={2}
        >
          {title}
        </GlobalText>

        {/* 底部行 */}
        <View style={styles.bottomRow}>
          {/* 专辑标题 */}
          {/* <GlobalText
            style={[
              styles.albumTitle,
              { color: theme.regularTextColor }
            ]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {displayedAlbumTitle}
          </GlobalText> */}

          {/* 时长信息 */}
          <View style={styles.durationContainer}>
            <View style={styles.iconWrapper}>
              <Image
                source={listen_history_tag}
                style={[
                  styles.durationIcon,
                  { tintColor: theme.regularTextColor }
                ]}
                resizeMode="contain"
              />
            </View>
            <GlobalText
              style={[
                styles.duration,
                { color: theme.regularTextColor }
              ]}
            >
              {duration}
            </GlobalText>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
  },
  coverContainer: {
    position: 'relative',
    width: xmCarUIEle(120),
    height: xmCarUIEle(120),
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  playIcon: {
    position: 'absolute',
    left: xmCarUIHSpace(-4),
    bottom: xmCarUIVSpace(-8),
    width: xmCarUIEle(64),
    height: xmCarUIEle(64),
    resizeMode: 'cover',
  },
  contentContainer: {
    flex: 1,
    marginLeft: xmCarUIHSpace(12),
    justifyContent: 'space-around',
  },
  title: {
    fontSize: xmCarUIFont(28),
    lineHeight: xmCarUIFont(34),
    fontWeight: '500',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'nowrap',
    height: xmCarUIFont(28),
  },
  albumTitle: {
    fontSize: xmCarUIFont(24),
    marginRight: xmCarUIHSpace(16),
    flexShrink: 1,
    lineHeight: xmCarUIFont(28),
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    height: '100%',
  },
  iconWrapper: {
    width: xmCarUIEle(16),
    height: xmCarUIFont(28),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: xmCarUIHSpace(4),
    marginTop: -xmCarUIVSpace(3),
  },
  durationIcon: {
    width: xmCarUIEle(24),
    height: xmCarUIEle(24),
  },
  duration: {
    fontSize: xmCarUIFont(24),
    lineHeight: xmCarUIFont(28),
  }
});

export default MediaCard;