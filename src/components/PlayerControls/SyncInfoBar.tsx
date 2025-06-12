import React, { useEffect, useState } from 'react';
import { View, Image, DeviceEventEmitter, NativeModules, TouchableOpacity } from 'react-native';
import GlobalText from '../GlobalText';
import play_loop from '../../appImages/play_loop';
import useApp from '../../hooks/useApp';
import { useWindowDimensions } from 'react-native';
import { xmCarUIEle, xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import icon_transfer from '../../appImages/icon_transfer';

interface AudioTransferVisibilityParams {
  isVisibile: boolean;
  displayMessage: string;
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
    height: isLandscape ? xmCarUIShortSpace(40) : xmCarUIEle(40),
    paddingLeft: isLandscape ? xmCarUIEle(16) : xmCarUIShortSpace(16),
    paddingRight: isLandscape ? xmCarUIEle(16) : xmCarUIShortSpace(16),
    borderRadius: isLandscape ? xmCarUIShortSpace(40) / 2 : xmCarUIEle(40) / 2,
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

 useEffect(() => {
   const showListener = DeviceEventEmitter.addListener(
     'audioTransferComponentVisibility',
     (params: AudioTransferVisibilityParams) => {
       // 事件回调，控制可见性
       console.log('audioTransferComponentVisibility event:', params.isVisibile);
       setShowTransfer(params.isVisibile);
       setDisplayMessage(params.displayMessage);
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
    NativeModules.AudioTransfer.checkTransferComponentVisibility().then((result: { isVisible: boolean; displayMessage: string }) => {
      console.log('checkTransferComponentVisibility result:', result);
      console.log('checkTransferComponentVisibility result.isVisibile:', result.isVisible);
      setShowTransfer(result.isVisible);
      setDisplayMessage(result.displayMessage);
    }).catch(() => {
      console.log('checkTransferComponentVisibility error');
      setShowTransfer(false);
      setDisplayMessage('');
    });
  }, []);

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
        <Image source={icon_transfer} style={iconStyle} />
        <GlobalText style={textStyle}>{displayMessage}</GlobalText>
      </View>
    </TouchableOpacity>
  );
};

export default SyncInfoBar; 