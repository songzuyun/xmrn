import React, { useContext, useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, Pressable, Image } from 'react-native';
import { xmCarUIShortSpace, xmCarUIShortFont, xmCarUIEle } from '../../utils/bigScreen';
import IconFont from '../IconFont';
import playerPagePlay from '../../appImages/player_page_play';
import playerPagePause from '../../appImages/player_page_pause';
import PlayStatusContext, { PlaybackState } from '../../context/playStatusContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import { IconMap } from '../../constants/iconMap';
import playerPageBack15 from '../../appImages/player_page_back15';
import playerPageForward15 from '../../appImages/player_page_forward15';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import eventPlayerReport from '../../eventPlayerReport';
import eventNewReport from '../../eventReport/eventNewReport';
import { getParamsFromMediaId } from '../../utils';
import { usePlayProgress } from '../../context/playProgressContext';

// 新增props类型定义
type PlayControlsProps = {
  isFullscreen?: boolean;
};

// 修改组件签名，接收props
const PlayControls: React.FC<PlayControlsProps> = ({ isFullscreen }) => {
  const playStatus = useContext(PlayStatusContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const [isPlaying, setIsPlaying] = useState(false);
  const { hasPrevious, hasNext } = useMemo(() => ({
    hasPrevious: pageInfo.hasPrevious,
    hasNext: pageInfo.hasNext
  }), [pageInfo.hasPrevious, pageInfo.hasNext]);
  const { radio_id } = useMemo(() => ({
    radio_id: playStatus.mediaInfo?.normal_radio_id
  }), [playStatus.mediaInfo?.normal_radio_id]);

  // 获取当前mediaId参数
  let albumId = playStatus.mediaInfo?.album_id;
  let trackId = playStatus.mediaInfo?.track_id;
  if ((!albumId || !trackId) && playStatus.mediaId) {
    const params = getParamsFromMediaId(playStatus.mediaId);
    if (!albumId) albumId = params['album_id'];
    if (!trackId) trackId = params['track_id'];
  }

  const { currentTime, duration, updateProgress } = usePlayProgress();

  useEffect(() => {
    if (playStatus.state === PlaybackState.STATE_PLAYING) {
      setIsPlaying(true);
    } else if (playStatus.state === PlaybackState.STATE_PAUSED) {
      setIsPlaying(false);
    }
  }, [playStatus.state])


  const handlePlayPause = () => {
    NativeRNAudioPlayer.playPause();
    // eventPlayerReport.clickPlayButton(playStatus.state === PlaybackState.STATE_PLAYING ? '暂停' : '播放')
    eventNewReport.playerControlClick({ itemName: playStatus.state === PlaybackState.STATE_PLAYING ? '暂停' : '播放', albumId: albumId || '' })
  };

  const handlePrevious = () => {
    if (!hasPrevious) return;
    NativeRNAudioPlayer.playPre();
    // eventPlayerReport.clickPlayButton('上一首')
    eventNewReport.playerControlClick({ itemName: '上一首', albumId: albumId || '' })
  };

  const handleNext = () => {
    if (!hasNext) return;
    NativeRNAudioPlayer.playNext();
    // eventPlayerReport.clickPlayButton('下一首')
    eventNewReport.playerControlClick({ itemName: '下一首', albumId: albumId || '' })
  };

  const handleBackward = () => {
    if (!!radio_id) return;
    NativeRNAudioPlayer.playBack15();
    // eventPlayerReport.clickPlayButton('快退15秒')
    eventNewReport.playerControlClick({ itemName: '快退15秒', albumId: albumId || '' })
  };

  const handleForward = () => {
    if (!!radio_id) return;
    NativeRNAudioPlayer.playForward15();
    // eventPlayerReport.clickPlayButton('快进15秒')
    eventNewReport.playerControlClick({ itemName: '快进15秒', albumId: albumId || '' })
  };

  const controlHitSlop = {
    top: 20,
    bottom: 20,
    left: 20,
    right: 20
  };

  return (
    <View style={styles.playControls}>
      <Pressable
        onPress={handleBackward}
        hitSlop={controlHitSlop}
      >
        <Image
          source={playerPageBack15}
          style={[!!radio_id && styles.disabledButton, { width: xmCarUIShortFont(40), height: xmCarUIShortFont(40) }]}
        />
      </Pressable>
      <View style={styles.centerControls}>
        <Pressable onPress={handlePrevious} hitSlop={controlHitSlop}>
          <IconFont
            iconName={IconMap.play_pre}
            style={[
              styles.playControlIcon,
              !hasPrevious && styles.disabledButton,
              { fontSize: xmCarUIShortFont(40) }
            ]}
          />
        </Pressable>
        <Pressable
          style={[
            styles.playButton,
            {
              width: xmCarUIShortSpace(96),
              height: xmCarUIShortSpace(96),
              marginHorizontal: xmCarUIEle(80),
            }
          ]}
          onPress={handlePlayPause}
        >
          <Image
            source={isPlaying ? playerPagePause : playerPagePlay}
            style={{
              width: '100%',
              height: '100%'
            }}
            resizeMode="contain"
          />
        </Pressable>
        <Pressable onPress={handleNext} hitSlop={controlHitSlop}>
          <IconFont
            iconName={IconMap.play_next}
            style={[
              styles.playControlIcon,
              !hasNext && styles.disabledButton,
              { fontSize: xmCarUIShortFont(40) }
            ]}
          />
        </Pressable>
      </View>
      <Pressable
        onPress={handleForward}
        hitSlop={controlHitSlop}
      >
        <Image
          source={playerPageForward15}
          style={[!!radio_id && styles.disabledButton, { width: xmCarUIShortFont(40), height: xmCarUIShortFont(40) }]}
        />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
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
    alignItems: 'center',
  },
  playControlIcon: {
    color: '#FFFFFF',
  },
  playButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
});

export default PlayControls; 