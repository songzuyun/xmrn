import React, { useContext } from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemeContext } from '../../context/themeContext';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';
import IconFont from '../IconFont';
import GlobalText from '../GlobalText';

const PlayListControl = () => {
  const theme = useContext(ThemeContext);

  return (
    <View style={[styles.container, { backgroundColor: '#000000' }]}>
      <View style={styles.buttonContainer}>
        <View style={styles.button}>
          <IconFont 
            iconName="order_play" 
            style={[styles.icon, { color: '#FFFFFF' }]} 
          />
          <GlobalText style={[styles.text, { color: '#FFFFFF' }]}>
            顺序播放
          </GlobalText>
        </View>
        <View style={[styles.divider, { backgroundColor: theme.regularTextColor }]} />
        <View style={styles.button}>
          <IconFont 
            iconName="new_to_old" 
            style={[styles.icon, { color: '#FFFFFF' }]} 
          />
          <GlobalText style={[styles.text, { color: '#FFFFFF' }]}>
            从新到旧
          </GlobalText>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: xmCarUIShortSpace(40)
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: xmCarUIShortSpace(16),
  },
  icon: {
    fontSize: xmCarUIShortFont(32),
    marginRight: xmCarUIShortSpace(8),
  },
  text: {
    fontSize: xmCarUIShortFont(24),
  },
  divider: {
    width: 1,
    height: xmCarUIShortSpace(32),
    alignSelf: 'center',
  },
});

export default PlayListControl; 