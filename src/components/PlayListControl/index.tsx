import React, { useContext, useMemo } from 'react';
import { View, StyleSheet, NativeModules, TouchableOpacity } from 'react-native';
import { ThemeContext } from '../../context/themeContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';
import IconFont from '../IconFont';
import GlobalText from '../GlobalText';

const PlayListControl = () => {
  const theme = useContext(ThemeContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);

  const { isAsc, recordDesc, isRandom } = useMemo(() => ({
    isAsc: pageInfo.isAsc,
    recordDesc: pageInfo.recordDesc,
    isRandom: pageInfo.isRandom
  }), [pageInfo.isAsc, pageInfo.recordDesc, pageInfo.isRandom]);

  const playModeInfo = useMemo(() => {
    let iconName = 'order_play';
    let text = '顺序播放';

    if (isRandom === 1) {
      iconName = 'random_play';
      text = '随机播放';
    } else if (isRandom === 2) {
      iconName = 'single_play';
      text = '单曲循环';
    }

    return { iconName, text };
  }, [isRandom]);

  const orderInfo = useMemo(() => {
    let isNewToOld = false;
    if (isAsc) {
      isNewToOld = !recordDesc;
    } else {
      isNewToOld = recordDesc;
    }

    return {
      iconName: isNewToOld ? 'new_to_old' : 'old_to_new',
      text: isNewToOld ? '从新到旧' : '从旧到新'
    };
  }, [isAsc, recordDesc]);

  const handlePlayModePress = () => {
    NativeModules.RNAudioPlayer.changePlayMode();
  };

  const handleOrderPress = () => {
    NativeModules.RNAudioPlayer.setPlayOrder();
  };

  return (
    <View style={[styles.container, { backgroundColor: '#000000' }]}>
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.button} 
          onPress={handlePlayModePress}
          hitSlop={{ top: 10, bottom: 10, left: 0, right: 0 }}
          activeOpacity={1}
        >
          <IconFont 
            iconName={playModeInfo.iconName}
            style={[styles.icon, { color: '#FFFFFF' }]} 
          />
          <GlobalText style={[styles.text, { color: '#FFFFFF' }]}>
            {playModeInfo.text}
          </GlobalText>
        </TouchableOpacity>
        <View style={[styles.divider, { backgroundColor: theme.regularTextColor }]} />
        <TouchableOpacity 
          style={styles.button} 
          onPress={handleOrderPress}
          hitSlop={{ top: 10, bottom: 10, left: 0, right: 0 }}
          activeOpacity={1}
        >
          <IconFont 
            iconName={orderInfo.iconName}
            style={[styles.icon, { color: '#FFFFFF' }]} 
          />
          <GlobalText style={[styles.text, { color: '#FFFFFF' }]}>
            {orderInfo.text}
          </GlobalText>
        </TouchableOpacity>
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