import React, { useContext, useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, ToastAndroid } from 'react-native';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import PlayStatusContext, { PlaybackState } from '../../context/playStatusContext';
import useRNImage from '../../hooks/useRNImage';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import NativeLog from '../../specs/NativeLog';
import aiChannelEventReport from '../../aiChannelEventReport';

const PlayControls: React.FC = () => {

  const playStatus = useContext(PlayStatusContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const themeImages = useRNImage()

  useEffect(() => {
     NativeLog.d("airadio_create", "playStatus: " + playStatus.state)
  }, [playStatus.state]);

  const { hasPrevious, hasNext } = useMemo(() => ({
    hasPrevious: pageInfo.hasPrevious,
    hasNext: pageInfo.hasNext
  }), [pageInfo.hasPrevious, pageInfo.hasNext]);

  const handlePrevPress = () => {
    console.log("PlayControls", "点击了 上一曲，hasnext:" + hasPrevious)
    aiChannelEventReport.channelPlay({ adjustPlay: "上一首", currPage: "AI电台-播放页", xmRequestId: "" })
    if (!hasPrevious) {
      ToastAndroid.show('没有上一曲', ToastAndroid.SHORT)
      return
    }
    NativeRNAudioPlayer.playPre();
  };

  const handlePlayPress = async () => {
    console.log("PlayControls", "点击了 暂停和播放。。。。")
    const initialStatus = await NativeRNAudioPlayer.getPlayStatus();
    let play = ""
    if (initialStatus.isPlaying) {
      play = "暂停"
    }else {
      play = "播放"
    }
    aiChannelEventReport.channelPlay({ adjustPlay: play, currPage: "AI电台-播放页", xmRequestId: "" })
    NativeRNAudioPlayer.playPause();
  };

  const handleNextPress = () => {
    console.log("PlayControls", "点击了 下一曲，hasnext:" + hasNext)
    aiChannelEventReport.channelPlay({ adjustPlay: "下一首", currPage: "AI电台-播放页", xmRequestId: "" })
    if (!hasNext) {
      ToastAndroid.show('没有下一曲', ToastAndroid.SHORT)
      return
    }
    NativeRNAudioPlayer.playNext();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.button} 
        onPress={handlePrevPress}
        activeOpacity={0.7}
      >
        <Image 
          source={themeImages.ic_aichannel_previous}
          style={styles.icon}
          resizeMode="cover"
        />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.playButton} 
        onPress={handlePlayPress}
        activeOpacity={0.7}
      >
        
        <Image 
          source={playStatus.state === PlaybackState.STATE_PLAYING ?  themeImages.ic_aichannel_pause : themeImages.ic_aichannel_play}
          style={styles.playIcon}
          resizeMode="stretch"
        />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleNextPress}
        activeOpacity={0.7}
      >
        <Image 
          source={themeImages.ic_aichannel_next}
          style={styles.icon}
          resizeMode="cover"
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  button: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: xmCarUIShortSpace(144),
    height: xmCarUIShortSpace(144),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: xmCarUIEle(64),
  },
  icon: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
  },
  playIcon: {
    width: xmCarUIShortSpace(144),
    height: xmCarUIShortSpace(144),
  },
});

export default PlayControls;