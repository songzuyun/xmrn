import React, { useEffect, useState, useRef } from 'react';
import { View, Animated, Easing, DeviceEventEmitter, NativeModules, TouchableOpacity } from 'react-native';
import GlobalText from '../GlobalText';
import play_loop from '../../appImages/play_loop';
import useApp from '../../hooks/useApp';
import { useWindowDimensions } from 'react-native';
import { xmCarUIEle, xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import icon_transfer from '../../appImages/icon_transfer';
import { pow } from 'react-native-reanimated';

interface AudioTransferVisibilityParams {
  isVisibile: boolean;
  displayMessage: string;
  isTransferring: boolean;
}

const SyncInfoBar: React.FC = () => {
  const { isDarkMode } = useApp();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  // 横屏：高度/圆角/paddingTop/paddingBottom用xmCarUIShortSpace，fontSize用xmCarUIShortFont，其他用xmCarUIEle
  // 竖屏：高度/圆角/paddingTop/paddingBottom用xmCarUIEle，fontSize用xmCarUIEle，其他用xmCarUIShortSpace
  const containerStyle = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    // justifyContent: 'center' as const,
    height: isLandscape ? xmCarUIShortSpace(64) : xmCarUIEle(64),
    paddingLeft: isLandscape ? xmCarUIEle(16) : xmCarUIShortSpace(16),
    paddingRight: isLandscape ? xmCarUIEle(16) : xmCarUIShortSpace(16),
    borderRadius: isLandscape ? xmCarUIShortSpace(12) / 2 : xmCarUIEle(12) / 2,
    // alignSelf: 'center' as const,
    backgroundColor: '#3E677D',
    // position: 'absolute' as const,
    // left: isLandscape ? xmCarUIEle(180) : xmCarUIShortSpace(180),
    // transform: [{ translateX: -90 }], // 向左偏移自身宽度的一半
  };
  const iconStyle = {
    width: xmCarUIShortSpace(20),
    height: xmCarUIShortSpace(20),
    marginRight: isLandscape ? xmCarUIEle(8) : xmCarUIShortSpace(8),
  };
  const textStyle = {
    fontSize: isLandscape ? xmCarUIShortFont(24) : xmCarUIEle(24),
    color: '#fff',
    lineHeight: isLandscape ? xmCarUIShortFont(34) : xmCarUIEle(34),
    textAlign: 'center' as const,
  };

  const [showTransfer, setShowTransfer] = useState<boolean>(false);
  const [displayMessage, setDisplayMessage] = useState<string>('');
  const [isTransferring, setIsTransferring] = useState<boolean>(false);
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const showListener = DeviceEventEmitter.addListener(
      'audioTransferComponentVisibility',
      (params: AudioTransferVisibilityParams) => {
        // 事件回调，控制可见性
        console.log('audioTransferComponentVisibility event:', params.isVisibile);
        setShowTransfer(params.isVisibile);
        setDisplayMessage(params.displayMessage);
        setIsTransferring(params.isTransferring)
      }
    );
    // 清理监听器，防止内存泄漏
    return () => {
      showListener.remove();
    };
  }, []);

  useEffect(() => {
    // 获取初始可见性
    console.log('NativeModules.AudioTransfer.checkTransferComponentVisibility()');
    NativeModules.AudioTransfer.checkTransferComponentVisibility().then((result: { isVisible: boolean; displayMessage: string; isTransferring: boolean }) => {
      console.log('checkTransferComponentVisibility result:', result);
      console.log('checkTransferComponentVisibility result.isVisibile:', result.isVisible);
      console.log('checkTransferComponentVisibility result.isTransferring:', result.isTransferring);
      setShowTransfer(result.isVisible);
      setDisplayMessage(result.displayMessage);
      setIsTransferring(result.isTransferring)
    }).catch(() => {
      console.log('checkTransferComponentVisibility error');
      setShowTransfer(false);
      setDisplayMessage('');
    });
  }, []);

  // 启动旋转动画
  useEffect(() => {
    if (isTransferring) {
      const loop = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 3000, // 3秒转一圈
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      loop.start();
      return () => loop.stop();
    } else {
      rotateAnim.setValue(0);
    }
  }, [isTransferring, rotateAnim]);

  // 旋转插值
  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handlePress = () => {
    console.log('SyncInfoBar clicked');
    // TODO: 添加具体的点击处理逻辑
    NativeModules.AudioTransfer.showTransferDialog()
  };

  console.log('showTransfer', showTransfer);
  if (!showTransfer) return null;

  return (
    <TouchableOpacity activeOpacity={1} onPress={handlePress}>
      <View style={containerStyle}>
        <Animated.Image
          source={icon_transfer}
          style={[iconStyle, { transform: [{ rotate }] }]}
        />
        <GlobalText style={textStyle}>{displayMessage}</GlobalText>
      </View>
    </TouchableOpacity>
  );
};

export default SyncInfoBar; 