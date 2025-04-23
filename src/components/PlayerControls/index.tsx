import React, { useContext } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { ThemeContext } from '../../context/themeContext';
import { xmCarUIShortSpace, xmCarUIShortFont, xmCarUIEle } from '../../utils/bigScreen';
import IconFont from '../IconFont';
import GlobalText from '../GlobalText';
import album_icon_play from '../../appImages/album_icon_play';
import album_icon_pause from '../../appImages/album_icon_pause';
import PlayStatusContext, { PlaybackState } from '../../context/playStatusContext';
import { NativeModules } from 'react-native';

interface PlayerControlsProps {
  currentTime: number;
  duration: number;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onBackward: () => void;
  onForward: () => void;
}

const PlayerControls: React.FC<PlayerControlsProps> = ({
  currentTime,
  duration,
  onPlayPause,
  onPrevious,
  onNext,
  onBackward,
  onForward,
}) => {
  const theme = useContext(ThemeContext);
  const playStatus = useContext(PlayStatusContext);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* 顶部控制按钮组 */}
      <View style={styles.topControls}>
        <View style={styles.controlItem}>
          <IconFont iconName="" style={styles.controlIcon} />
          <GlobalText style={styles.controlText}>倍速</GlobalText>
        </View>
        <View style={styles.controlItem}>
          <IconFont iconName="sound_effect" style={styles.controlIcon} />
          <GlobalText style={styles.controlText}>音效</GlobalText>
        </View>
        <View style={styles.controlItem}>
          <IconFont iconName="more" style={styles.controlIcon} />
          <GlobalText style={styles.controlText}>更多</GlobalText>
        </View>
      </View>

      {/* 进度条和时间 */}
      <View style={styles.progressContainer}>
        <GlobalText style={[styles.timeText, styles.timeTextLeft]}>{formatTime(currentTime)}</GlobalText>
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(currentTime / (duration || 1)) * 100}%` }]} />
          </View>
          <View style={[styles.progressThumb, { left: `${(currentTime / (duration || 1)) * 100}%` }]} />
        </View>
        <GlobalText style={[styles.timeText, styles.timeTextRight]}>{formatTime(duration)}</GlobalText>
      </View>

      {/* 底部播放控制 */}
      <View style={styles.playControls}>
        <TouchableOpacity onPress={onBackward} style={styles.sideButton}>
          <IconFont iconName="back_15" style={styles.playControlIcon} />
        </TouchableOpacity>
        <View style={styles.centerControls}>
          <TouchableOpacity onPress={onPrevious}>
            <IconFont iconName="play_pre" style={styles.playControlIcon} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.playButton} onPress={onPlayPause}>
            <Image 
              source={playStatus.state === PlaybackState.STATE_PLAYING ? album_icon_pause : album_icon_play}
              style={styles.playButtonImage}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={onNext}>
            <IconFont iconName="play_next" style={styles.playControlIcon} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={onForward} style={styles.sideButton}>
          <IconFont iconName="forward_15" style={styles.playControlIcon} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: xmCarUIShortSpace(40),
    width: '100%',
  },
  controlItem: {
    alignItems: 'center',
  },
  controlIcon: {
    fontSize: xmCarUIShortFont(48),
    color: '#FFFFFF',
    marginBottom: xmCarUIShortSpace(4),
  },
  controlText: {
    fontSize: xmCarUIShortFont(24),
    color: '#FFFFFF',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: xmCarUIShortSpace(44),
    marginBottom: xmCarUIShortSpace(40),
    paddingHorizontal: 0,
  },
  timeText: {
    fontSize: xmCarUIShortFont(24),
    color: '#FFFFFF',
    width: xmCarUIShortSpace(120),
  },
  timeTextLeft: {
    textAlign: 'left',
  },
  timeTextRight: {
    textAlign: 'right',
  },
  progressBarContainer: {
    flex: 1,
    height: xmCarUIShortSpace(44),
    justifyContent: 'center',
    position: 'relative',
    marginHorizontal: xmCarUIEle(16),
  },
  progressBar: {
    height: xmCarUIShortSpace(4),
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: xmCarUIShortSpace(2),
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: xmCarUIShortSpace(2),
  },
  progressThumb: {
    position: 'absolute',
    width: xmCarUIShortSpace(12),
    height: xmCarUIShortSpace(12),
    borderRadius: xmCarUIShortSpace(6),
    backgroundColor: '#FFFFFF',
    top: '50%',
    marginLeft: xmCarUIShortSpace(-6),
    marginTop: xmCarUIShortSpace(-6),
  },
  playControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideButton: {
    width: xmCarUIShortSpace(40),
    alignItems: 'center',
  },
  playControlIcon: {
    fontSize: xmCarUIShortFont(40),
    color: '#FFFFFF',
  },
  playButton: {
    width: xmCarUIShortSpace(88),
    height: xmCarUIShortSpace(88),
    marginHorizontal: xmCarUIEle(80),
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonImage: {
    width: xmCarUIShortSpace(88),
    height: xmCarUIShortSpace(88),
  },
});

export default PlayerControls; 