import React, { useContext, useMemo, useState, useEffect, useRef } from 'react';
import { View, StyleSheet, NativeModules, TouchableOpacity } from 'react-native';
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
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const playStatus = useContext(PlayStatusContext);
  const [isOrderButtonDisabled, setIsOrderButtonDisabled] = useState(false);
  
  // 保存上一次有效的播放模式
  const lastValidModeRef = useRef({
    iconName: IconMap.order_play,
    text: '顺序播放'
  });

  // 新增：用于保存 handleOrderPress 的 timerId
  const orderBtnTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 如果不是专辑类型，不展示UI
  

  const { isAsc, recordDesc, isRandom } = useMemo(() => ({
    isAsc: pageInfo.isAsc ?? true,
    recordDesc: pageInfo.recordDesc ?? true,
    isRandom: pageInfo.isRandom ?? 1
  }), [pageInfo.isAsc, pageInfo.recordDesc, pageInfo.isRandom]);

  const playModeInfo = useMemo(() => {
    console.log('playModeInfo渲染，isRandom:', isRandom);
    
    // 使用预设值作为结果
    let result = {
      iconName: lastValidModeRef.current.iconName,
      text: lastValidModeRef.current.text
    };
    
    // 只更新预期的isRandom值
    if (isRandom === 1) {
      result = {
        iconName: IconMap.order_play,
        text: '顺序播放'
      };
      // 保存有效值
      lastValidModeRef.current = result;
    } else if (isRandom === 2) {
      result = {
        iconName: IconMap.random_play,
        text: '随机播放'
      };
      // 保存有效值
      lastValidModeRef.current = result;
    } else if (isRandom === 3) {
      result = {
        iconName: IconMap.single_play,
        text: '单曲循环'
      };
      // 保存有效值
      lastValidModeRef.current = result;
    } else if (isRandom !== undefined) {
      // 对于非1、2、3的值，保持上次的有效播放方式
      console.log('发现非预期的isRandom值:', isRandom, '，保持上一次的有效播放方式');
    }
    
    return result;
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
    // 新增：清理旧 timer
    if (orderBtnTimerRef.current) {
      clearTimeout(orderBtnTimerRef.current);
      orderBtnTimerRef.current = null;
    }
    setIsOrderButtonDisabled(true);
    console.log('🎵🎵🎵 调用 setPlayOrder');
    try {
      NativeRNAudioPlayer.setPlayOrder();
      console.log('🎵🎵🎵 setPlayOrder 调用成功');
    } catch (error) {
      console.error('🎵🎵🎵 setPlayOrder 调用失败:', error);
    }
    // 新增：保存 timerId
    orderBtnTimerRef.current = setTimeout(() => {
      console.log('🎵🎵🎵 重置按钮状态');
      setIsOrderButtonDisabled(false);
      orderBtnTimerRef.current = null;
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
      // 新增：组件卸载时清理 handleOrderPress 的 timer
      if (orderBtnTimerRef.current) {
        clearTimeout(orderBtnTimerRef.current);
        orderBtnTimerRef.current = null;
      }
    };
  }, [isOrderButtonDisabled]);

  useEffect(() => {
    setIsOrderButtonDisabled(false);
  }, [isAsc]);
  if (playStatus.mediaInfo?.kind !== MediaTypes.TYPE_ALBUM) {
    return <View style={{ height: xmCarUIShortSpace(0) }}></View>;
  }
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
        <View style={[styles.divider, { backgroundColor: 'rgba(255, 255, 255, 0.08)', height: xmCarUIShortSpace(32) }]} />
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