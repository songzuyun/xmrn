import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, NativeModules, PanResponder, GestureResponderEvent, PanResponderGestureState } from 'react-native';
import { xmCarUIShortSpace, xmCarUIShortFont, xmCarUIEle } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { usePlayProgress } from '../../context/playProgressContext';

const ProgressBar: React.FC = () => {
  const { currentTime, duration, updateProgress } = usePlayProgress();
  const [isDragging, setIsDragging] = useState(false);
  const [tempProgress, setTempProgress] = useState(0);
  const progressBarRef = useRef<View>(null);
  const progressBarWidth = useRef(0);
  const startX = useRef(0);
  const currentProgress = useRef(0);

  const hitSlop = {
    top: xmCarUIShortSpace(20),
    bottom: xmCarUIShortSpace(20),
    left: xmCarUIShortSpace(20),
    right: xmCarUIShortSpace(20),
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e: GestureResponderEvent) => {
        setIsDragging(true);
        startX.current = e.nativeEvent.locationX;
        const progress = e.nativeEvent.locationX / progressBarWidth.current;
        currentProgress.current = progress;
        setTempProgress(progress);
      },
      onPanResponderMove: (e: GestureResponderEvent, gestureState: PanResponderGestureState) => {
        setIsDragging(true);
        const newX = startX.current + gestureState.dx;
        const progress = Math.max(0, Math.min(newX / progressBarWidth.current, 1));
        currentProgress.current = progress;
        setTempProgress(progress);
        console.log('onPanResponderMove progress:', progress);
      },
      onPanResponderRelease: () => {
        setIsDragging(false);
        console.log('onPanResponderRelease');
        console.log('currentProgress.current', currentProgress.current);
        const newPosition = Math.max(0, Math.min(currentProgress.current * duration, duration));
        console.log('newPosition', newPosition);
        updateProgress(newPosition, duration);
        NativeModules.RNAudioPlayer.seekTo(newPosition * 1000);
      },
    })
  ).current;

  const calculateProgress = (x: number) => {
    if (progressBarWidth.current === 0) return;
    const progress = Math.max(0, Math.min(x / progressBarWidth.current, 1));
    currentProgress.current = progress;
    setTempProgress(progress);
    console.log('calculateProgress progress', progress);
  };

  console.log('currentTime', currentTime);

  const displayProgress = isDragging ? tempProgress : (currentTime / (duration || 1));
  const displayTime = isDragging ? tempProgress * duration : currentTime;

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.progressContainer}>
      <GlobalText style={[styles.timeText, styles.timeTextLeft]}>{formatTime(displayTime)}</GlobalText>
      <View 
        style={styles.progressBarContainer}
        ref={progressBarRef}
        onLayout={(event) => {
          progressBarWidth.current = event.nativeEvent.layout.width;
        }}
        {...panResponder.panHandlers}
        hitSlop={hitSlop}
      >
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${displayProgress * 100}%` }]} />
        </View>
        <View style={[styles.progressThumb, { left: `${displayProgress * 100}%` }]} />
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