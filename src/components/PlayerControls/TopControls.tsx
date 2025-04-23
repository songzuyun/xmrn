import React from 'react';
import { View, StyleSheet } from 'react-native';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';
import IconFont from '../IconFont';
import GlobalText from '../GlobalText';

const TopControls: React.FC = () => {
  return (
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
  controlIcon: {
    fontSize: xmCarUIShortFont(48),
    color: '#FFFFFF',
    marginBottom: xmCarUIShortSpace(4),
  },
  controlText: {
    fontSize: xmCarUIShortFont(24),
    color: '#FFFFFF',
  },
});

export default TopControls; 