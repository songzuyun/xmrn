import React, { useContext, useMemo, useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemeContext } from '../../context/themeContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';
import IconFont from '../IconFont';
import GlobalText from '../GlobalText';
import PlayStatusContext from '../../context/playStatusContext';
import MediaTypes from '../../constants/mediaTypes';
import { IconMap } from '../../constants/iconMap';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';

const PlayListControl = () => {
  const theme = useContext(ThemeContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const playStatus = useContext(PlayStatusContext);
  const [isOrderButtonDisabled, setIsOrderButtonDisabled] = useState(false);
  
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
    let iconName = IconMap.order_play;
    let text = '顺序播放';

    if (isRandom === 2) {
      iconName = IconMap.random_play;
      text = '随机播放';
    } else if (isRandom === 3) {
      iconName = IconMap.single_play;
      text = '单曲循环';
    }

    return { iconName, text };
  }, [isRandom]);

  const orderInfo = useMemo(() => {
    let isNewToOld = false;
    if (isAsc) {
      isNewToOld = recordDesc;
    } else {
      isNewToOld = !recordDesc;
    }

    return {
      iconName: isNewToOld ? IconMap.new_to_old : IconMap.old_to_new,
      text: isNewToOld ? '从新到旧' : '从旧到新'
    };
  }, [isAsc, recordDesc]);

  const handlePlayModePress = () => {
    NativeRNAudioPlayer.changePlayMode();
  };

  const handleOrderPress = () => {
    console.log('🎵🎵🎵 顺序按钮被点击');
    if (isOrderButtonDisabled) {
      console.log('🎵🎵🎵 按钮被禁用，忽略点击');
      return;
    }
    
    setIsOrderButtonDisabled(true);
    console.log('🎵🎵🎵 调用 setPlayOrder');
    try {
      NativeRNAudioPlayer.setPlayOrder();
      console.log('🎵🎵🎵 setPlayOrder 调用成功');
    } catch (error) {
      console.error('🎵🎵🎵 setPlayOrder 调用失败:', error);
    }
    
    setTimeout(() => {
      console.log('🎵🎵🎵 重置按钮状态');
      setIsOrderButtonDisabled(false);
    }, 500);
  };

  useEffect(() => {
    let timerRef: NodeJS.Timeout | null = null;
    
    if (isOrderButtonDisabled) {
      timerRef = setTimeout(() => {
        setIsOrderButtonDisabled(false);
      }, 500);
    }
    
    return () => {
      if (timerRef) {
        clearTimeout(timerRef);
        timerRef = null;
      }
    };
  }, [isOrderButtonDisabled]);

  useEffect(() => {
    setIsOrderButtonDisabled(false);
  }, [isAsc]);

  return (
    <View style={[styles.container]}>
      <View style={[styles.buttonContainer, { height: xmCarUIShortSpace(40) }]}>
        <TouchableOpacity 
          style={[styles.button, { paddingHorizontal: xmCarUIShortSpace(16) }]} 
          onPress={handlePlayModePress}
          hitSlop={{ top: 20, bottom: 20, left: 10, right: 10 }}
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
          hitSlop={{ top: 20, bottom: 20, left: 10, right: 10 }}
          activeOpacity={1}
          disabled={isOrderButtonDisabled}
        >
          <IconFont 
            iconName={orderInfo.iconName}
            style={[styles.icon, { 
              color: '#FFFFFF', 
              fontSize: xmCarUIShortFont(32), 
              marginRight: xmCarUIShortSpace(8),
              opacity: isOrderButtonDisabled ? 0.4 : 1
            }]} 
          />
          <GlobalText style={[styles.text, { 
            color: '#FFFFFF', 
            fontSize: xmCarUIShortFont(24),
            opacity: isOrderButtonDisabled ? 0.4 : 1
          }]}>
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