import React, { useContext, useMemo } from 'react';
import { View, StyleSheet, NativeModules, TouchableOpacity } from 'react-native';
import { ThemeContext } from '../../context/themeContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';
import IconFont from '../IconFont';
import GlobalText from '../GlobalText';
import PlayStatusContext from '../../context/playStatusContext';
import MediaTypes from '../../constants/mediaTypes';

const PlayListControl = () => {
  const theme = useContext(ThemeContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const playStatus = useContext(PlayStatusContext);
  // 如果不是专辑类型，不展示UI
  if (playStatus.mediaInfo?.kind !== MediaTypes.TYPE_ALBUM) {
    return <View style={{ height: xmCarUIShortSpace(40) }}></View>;
  }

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
      <View style={[styles.buttonContainer, { height: xmCarUIShortSpace(40) }]}>
        <TouchableOpacity 
          style={[styles.button, { paddingHorizontal: xmCarUIShortSpace(16) }]} 
          onPress={handlePlayModePress}
          hitSlop={{ top: 10, bottom: 10, left: 0, right: 0 }}
          activeOpacity={1}
        >
          <IconFont 
            iconName={playModeInfo.iconName}
            style={[styles.icon, { color: '#FFFFFF', fontSize: xmCarUIShortFont(32), marginRight: xmCarUIShortSpace(8) }]} 
          />
          <GlobalText style={[styles.text, { color: '#FFFFFF', fontSize: xmCarUIShortFont(24) }]}>
            {playModeInfo.text}
          </GlobalText>
        </TouchableOpacity>
        <View style={[styles.divider, { backgroundColor: theme.regularTextColor, height: xmCarUIShortSpace(32) }]} />
        <TouchableOpacity 
          style={[styles.button, { paddingHorizontal: xmCarUIShortSpace(16) }]} 
          onPress={handleOrderPress}
          hitSlop={{ top: 10, bottom: 10, left: 0, right: 0 }}
          activeOpacity={1}
        >
          <IconFont 
            iconName={orderInfo.iconName}
            style={[styles.icon, { color: '#FFFFFF', fontSize: xmCarUIShortFont(32), marginRight: xmCarUIShortSpace(8) }]} 
          />
          <GlobalText style={[styles.text, { color: '#FFFFFF', fontSize: xmCarUIShortFont(24) }]}>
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
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
  },
  text: {
  },
  divider: {
    width: 1,
    alignSelf: 'center',
  },
});

export default PlayListControl; 