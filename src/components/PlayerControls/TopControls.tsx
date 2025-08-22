import React, { useContext, useMemo } from 'react';
import { View, StyleSheet, Image, Text, TouchableOpacity, useWindowDimensions, NativeModules } from 'react-native';
import { xmCarUIShortSpace, xmCarUIShortFont, xmCarUIEle } from '../../utils/bigScreen';
import IconFont from '../IconFont';
import GlobalText from '../GlobalText';
import player_page_speed_bg from '../../appImages/player_page_speed_bg';
import player_page_more from '../../appImages/player_page_more';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import { IconMap } from '../../constants/iconMap';
import MoreSettingsManager from '../../screens/Dialog/MoreSettings/MoreSettingsManager';
import SpeedManager from '../../screens/Dialog/Speed/SpeedManager';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import PlayStatusContext from '../../context/playStatusContext';
import eventNewReport from '../../eventReport/eventNewReport';
import { getParamsFromMediaId } from '../../utils';

const TopControls: React.FC = () => {
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const { width, height } = useWindowDimensions();
  const isPortrait = height > width;

  const { speed, hasSoundEffect } = useMemo(() => ({
    speed: pageInfo.speed,
    hasSoundEffect: pageInfo.hasSoundEffect
  }), [pageInfo.speed, pageInfo.hasSoundEffect]);
  const playStatus = useContext(PlayStatusContext);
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


  const formatSpeed = (speed: number) => {
    return `${speed.toFixed(1)}x`;
  };

  const handleSpeedPress = () => {
    // TODO: 实现倍速点击逻辑
    if (!!radio_id) return;
    console.log('Speed pressed');
    SpeedManager.show();
    eventNewReport.playerControlClick({ itemName: '倍速', albumId: albumId || '' })
  };

  const handleSoundEffectPress = () => {
    // TODO: 实现音效点击逻辑
    if (!!radio_id) return;
    console.log('Sound effect pressed');
    NativeRNAudioPlayer.showSoundEffectDialog();
    eventNewReport.playerControlClick({ itemName: '音效', albumId: albumId || '' })
  };

  const handleMorePress = () => {
    if (!!radio_id) return;
    console.log('More pressed');
    MoreSettingsManager.show();
    eventNewReport.playerControlClick({ itemName: '更多', albumId: albumId || '' })
  };

  const handleListPress = () => {
    // TODO: 实现列表点击逻辑
    console.log('List pressed');
    NativeRNAudioPlayer.showMediaListDialog();
    eventNewReport.playerControlClick({ itemName: '列表', albumId: albumId || '' })
  };

  return (
    <View style={[styles.topControls, { marginBottom: xmCarUIEle(40) }]}>
      <TouchableOpacity style={[styles.controlItem, !!radio_id && styles.disabledButton]} onPress={handleSpeedPress} activeOpacity={!!radio_id ? 0.4 : 0.7}>
        <View style={styles.speedContainer}>
          <Image
            source={player_page_speed_bg}
            style={[styles.imageIcon, {
              width: xmCarUIShortFont(48),
              height: xmCarUIShortFont(48),
              marginBottom: xmCarUIShortSpace(4)
            }]}
          />
          <Text style={[styles.speedText, { fontSize: xmCarUIShortFont(16), lineHeight: xmCarUIShortFont(16) }]}>{formatSpeed(speed)}</Text>
        </View>
        <GlobalText style={[styles.controlText, { fontSize: xmCarUIShortFont(24) }]}>倍速</GlobalText>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.controlItem, !!radio_id && styles.disabledButton]} onPress={handleSoundEffectPress} activeOpacity={!!radio_id ? 0.4 : 0.7}>
        <IconFont
          iconName={hasSoundEffect ? IconMap.sound_effect_on : IconMap.sound_effect_off}
          style={[styles.iconFontStyle, {
            fontSize: xmCarUIShortFont(50),
            marginBottom: xmCarUIShortSpace(4)
          }]}
        />
        <GlobalText style={[styles.controlText, { fontSize: xmCarUIShortFont(24) }]}>音效</GlobalText>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.controlItem, !!radio_id && styles.disabledButton]} onPress={handleMorePress} activeOpacity={!!radio_id ? 0.4 : 0.7}>
        <Image
          source={player_page_more}
          style={[styles.imageIcon, {
            width: xmCarUIShortFont(48),
            height: xmCarUIShortFont(48),
            marginBottom: xmCarUIShortSpace(4)
          }]}
        />
        <GlobalText style={[styles.controlText, { fontSize: xmCarUIShortFont(24) }]}>更多</GlobalText>
      </TouchableOpacity>

      {/* 列表 (仅竖屏显示) */}
      {isPortrait && (
        <TouchableOpacity style={styles.controlItem} onPress={handleListPress} activeOpacity={0.7}>
          <IconFont
            iconName={IconMap.play_list}
            style={[styles.iconFontStyle, {
              fontSize: xmCarUIShortFont(48),
              marginBottom: xmCarUIShortSpace(4)
            }]}
          />
          <GlobalText style={[styles.controlText, { fontSize: xmCarUIShortFont(24) }]}>列表</GlobalText>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  controlItem: {
    alignItems: 'center',
  },
  imageIcon: {},
  iconFontStyle: {
    color: '#FFFFFF',
  },
  controlText: {
    color: '#FFFFFF',
  },
  speedContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedText: {
    position: 'absolute',
    fontFamily: 'xmly_number',
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.4,
  },
});

export default TopControls; 