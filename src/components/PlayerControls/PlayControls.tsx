import React, { useContext } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { xmCarUIShortSpace, xmCarUIShortFont, xmCarUIEle } from '../../utils/bigScreen';
import IconFont from '../IconFont';
import album_icon_play from '../../appImages/album_icon_play';
import album_icon_pause from '../../appImages/album_icon_pause';
import PlayStatusContext, { PlaybackState } from '../../context/playStatusContext';
import { NativeModules } from 'react-native';

const PlayControls: React.FC = () => {
  const playStatus = useContext(PlayStatusContext);

  const handlePlayPause = () => {
    NativeModules.RNAudioPlayer.playOrPause();
  };

  const handlePrevious = () => {
    NativeModules.RNAudioPlayer.skipToPrevious();
  };

  const handleNext = () => {
    NativeModules.RNAudioPlayer.skipToNext();
  };

  const handleBackward = () => {
    NativeModules.RNAudioPlayer.seekBackward();
  };

  const handleForward = () => {
    NativeModules.RNAudioPlayer.seekForward();
  };

  return (
    <View style={styles.playControls}>
      <TouchableOpacity onPress={handleBackward} style={styles.sideButton}>
        <IconFont iconName="back_15" style={styles.playControlIcon} />
      </TouchableOpacity>
      <View style={styles.centerControls}>
        <TouchableOpacity onPress={handlePrevious}>
          <IconFont iconName="play_pre" style={styles.playControlIcon} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.playButton} onPress={handlePlayPause}>
          <Image 
            source={playStatus.state === PlaybackState.STATE_PLAYING ? album_icon_pause : album_icon_play}
            style={styles.playButtonImage}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleNext}>
          <IconFont iconName="play_next" style={styles.playControlIcon} />
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={handleForward} style={styles.sideButton}>
        <IconFont iconName="forward_15" style={styles.playControlIcon} />
      </TouchableOpacity>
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

export default PlayControls; 