import React, { useEffect } from 'react';
import { View, StyleSheet, NativeModules } from 'react-native';
import { xmCarUIShortSpace, xmCarUIShortFont, xmCarUIEle } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { usePlayProgress } from '../../context/playProgressContext';

const ProgressBar: React.FC = () => {
  const { currentTime, duration } = usePlayProgress();

  useEffect(() => {
    const initTimeStatus = async () => {
      try {
        const timeStatus = await NativeModules.RNAudioPlayer.getTimeStatus();
        if (timeStatus) {
          // Native 方法返回的数据会包含 currentTime 和 duration
          const { currentTime: initialTime, duration: totalDuration } = timeStatus;
          // 这里不需要手动设置状态，因为这些值会通过 context 自动更新
          console.log('currentTime', initialTime);
          console.log('duration', totalDuration);
        }
      } catch (error) {
        console.error('获取播放进度失败:', error);
      }
    };

    initTimeStatus();
  }, []);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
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
  );
};

const styles = StyleSheet.create({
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
});

export default ProgressBar; 