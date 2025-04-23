import React, { useContext, useMemo } from 'react';
import { View, StyleSheet, Image, Text } from 'react-native';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';
import IconFont from '../IconFont';
import GlobalText from '../GlobalText';
import player_page_speed_bg from '../../appImages/player_page_speed_bg';
import player_page_more from '../../appImages/player_page_more';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';

const TopControls: React.FC = () => {
  const { pageInfo } = useContext(PlayerPageInfoContext);
  
  const { speed, hasSoundEffect } = useMemo(() => ({
    speed: pageInfo.speed,
    hasSoundEffect: pageInfo.hasSoundEffect
  }), [pageInfo.speed, pageInfo.hasSoundEffect]);
  
  const formatSpeed = (speed: number) => {
    return Number.isInteger(speed) ? `${speed}.0x` : `${speed}x`;
  };
  
  return (
    <View style={styles.topControls}>
      <View style={styles.controlItem}>
        <View style={styles.speedContainer}>
          <Image source={player_page_speed_bg} style={styles.imageIcon} />
          <Text style={styles.speedText}>{formatSpeed(speed)}</Text>
        </View>
        <GlobalText style={styles.controlText}>倍速</GlobalText>
      </View>
      <View style={styles.controlItem}>
        <IconFont 
          iconName={hasSoundEffect ? "sound_effect_on" : "sound_effect_off"} 
          style={styles.iconFontStyle} 
        />
        <GlobalText style={styles.controlText}>音效</GlobalText>
      </View>
      <View style={styles.controlItem}>
        <Image source={player_page_more} style={styles.imageIcon} />
        <GlobalText style={styles.controlText}>更多</GlobalText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: xmCarUIShortSpace(40),
    width: '100%',
  },
  controlItem: {
    alignItems: 'center',
  },
  imageIcon: {
    width: xmCarUIShortFont(48),
    height: xmCarUIShortFont(48),
    marginBottom: xmCarUIShortSpace(4),
  },
  iconFontStyle: {
    fontSize: xmCarUIShortFont(48),
    color: '#FFFFFF',
    marginBottom: xmCarUIShortSpace(4),
  },
  controlText: {
    fontSize: xmCarUIShortFont(24),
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
    fontSize: xmCarUIShortFont(18),
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

export default TopControls; 