import React, { useEffect, useState, useRef, useContext } from 'react';
import { View, StyleSheet, NativeModules, PanResponder, GestureResponderEvent, PanResponderGestureState, useWindowDimensions } from 'react-native';
import { xmCarUIShortSpace, xmCarUIShortFont, xmCarUIEle } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { usePlayProgress } from '../../context/playProgressContext';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import eventPlayerReport from '../../eventPlayerReport';
import eventNewReport from '../../eventReport/eventNewReport';
import PlayStatusContext from '../../context/playStatusContext';
import { getParamsFromMediaId } from '../../utils';

// 新增props类型定义
type ProgressBarProps = {
  isFullscreen?: boolean;
};

// 修改组件签名，接收props
const ProgressBar: React.FC<ProgressBarProps> = ({ isFullscreen }) => {
  const { currentTime, duration, updateProgress } = usePlayProgress();
  const [isDragging, setIsDragging] = useState(false);
  const [tempProgress, setTempProgress] = useState(0);
  const progressBarRef = useRef<View>(null);
  const progressBarWidth = useRef(0);
  const startX = useRef(0);
  const currentProgress = useRef(0);
  const durationRef = useRef(duration);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  // 获取当前mediaId参数
  const playStatus = useContext(PlayStatusContext);
  let albumId = playStatus.mediaInfo?.album_id;
  let trackId = playStatus.mediaInfo?.track_id;
  if ((!albumId || !trackId) && playStatus.mediaId) {
    const params = getParamsFromMediaId(playStatus.mediaId);
    if (!albumId) albumId = params['album_id'];
    if (!trackId) trackId = params['track_id'];
  }


  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  const getSpacing = (value: number) => {
    return isLandscape ? xmCarUIShortSpace(value) : xmCarUIEle(value);
  };

  const getMarginSpacing = (value: number) => {
    return isLandscape ? xmCarUIEle(value) : xmCarUIShortSpace(value);
  };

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
        const newPosition = Math.max(0, Math.min(currentProgress.current * durationRef.current, durationRef.current));
        console.log('newPosition', newPosition);
        console.log('newPosition duration', durationRef.current);
        updateProgress(newPosition, durationRef.current);
        NativeRNAudioPlayer.seekTo(newPosition * 1000);
        // eventPlayerReport.clickPlayButton('拖动进度条')
        eventNewReport.playerControlClick({ itemName: '拖动进度条', albumId: albumId || '' })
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

  console.log('calculateProgress currentTime', currentTime);
  console.log('calculateProgress duration', duration);
  const displayProgress = isDragging ? tempProgress : (currentTime / (duration || 1));
  const displayTime = isDragging ? tempProgress * duration : currentTime;

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={[
      styles.progressContainer,
      {
        height: getSpacing(44),
        marginBottom: getSpacing(40),
      }
    ]}>
      <GlobalText style={[
        styles.timeText,
        styles.timeTextLeft,
        { fontSize: xmCarUIShortFont(24) }
      ]}>{formatTime(displayTime)}</GlobalText>
      <View
        style={[
          styles.progressBarContainer,
          {
            height: getSpacing(44),
            marginHorizontal: getMarginSpacing(16),
          }
        ]}
        ref={progressBarRef}
        onLayout={(event) => {
          progressBarWidth.current = event.nativeEvent.layout.width;
        }}
        {...panResponder.panHandlers}
        hitSlop={hitSlop}
      >
        <View style={[styles.progressBar, { height: getSpacing(4), borderRadius: getSpacing(2) }]}>
          <View style={[styles.progressFill, { width: `${displayProgress * 100}%`, borderRadius: getSpacing(2) }]} />
        </View>
        <View
          style={[
            styles.progressThumb,
            {
              left: `${displayProgress * 100}%`,
              width: getSpacing(12),
              height: getSpacing(12),
              borderRadius: getSpacing(6),
              marginLeft: getSpacing(-6),
              marginTop: getSpacing(-6)
            }
          ]}
        />
      </View>
      <GlobalText style={[
        styles.timeText,
        styles.timeTextRight,
        { fontSize: xmCarUIShortFont(24) }
      ]}>{formatTime(duration)}</GlobalText>
    </View>
  );
};

const styles = StyleSheet.create({
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 0,
  },
  timeText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily: 'xmly_number',
  },
  timeTextLeft: {
    textAlign: 'left',
  },
  timeTextRight: {
    textAlign: 'right',
  },
  progressBarContainer: {
    flex: 1,
    justifyContent: 'center',
    position: 'relative',
  },
  progressBar: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  progressThumb: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    top: '50%',
  },
});

export default ProgressBar; 