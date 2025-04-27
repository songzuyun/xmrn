import React, { useContext, useMemo } from 'react';
import { View, StyleSheet, Pressable, Image } from 'react-native';
import { xmCarUIShortSpace, xmCarUIShortFont, xmCarUIEle } from '../../utils/bigScreen';
import IconFont from '../IconFont';
import album_icon_play from '../../appImages/album_icon_play';
import album_icon_pause from '../../appImages/album_icon_pause';
import PlayStatusContext, { PlaybackState } from '../../context/playStatusContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import { NativeModules } from 'react-native';
import { IconMap } from '../../constants/iconMap';

const PlayControls: React.FC = () => {
  const playStatus = useContext(PlayStatusContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  
  const { hasPrevious, hasNext } = useMemo(() => ({
    hasPrevious: pageInfo.hasPrevious,
    hasNext: pageInfo.hasNext
  }), [pageInfo.hasPrevious, pageInfo.hasNext]);

  const handlePlayPause = () => {
    NativeModules.RNAudioPlayer.playPause();
  };

  const handlePrevious = () => {
    if (!hasPrevious) return;
    NativeModules.RNAudioPlayer.playPre();
  };

  const handleNext = () => {
    if (!hasNext) return;
    NativeModules.RNAudioPlayer.playNext();
  };

  const handleBackward = () => {
    NativeModules.RNAudioPlayer.playBack15();
  };

  const handleForward = () => {
    NativeModules.RNAudioPlayer.playForward15();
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
        <IconFont 
          iconName={IconMap.back_15} 
          style={[styles.playControlIcon, { fontSize: xmCarUIShortFont(40) }]} 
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
              width: xmCarUIShortSpace(88),
              height: xmCarUIShortSpace(88),
              marginHorizontal: xmCarUIEle(80)
            }
          ]} 
          onPress={handlePlayPause}
        >
          <Image 
            source={playStatus.state === PlaybackState.STATE_PLAYING ? album_icon_pause : album_icon_play}
            style={{
              width: xmCarUIShortSpace(88),
              height: xmCarUIShortSpace(88)
            }}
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
        <IconFont 
          iconName={IconMap.forward_15}
          style={[styles.playControlIcon, { fontSize: xmCarUIShortFont(40) }]} 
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