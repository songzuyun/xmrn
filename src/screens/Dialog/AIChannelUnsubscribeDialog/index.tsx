import React, { useContext, useState, useEffect } from 'react';
import { Modal, View, StyleSheet, Image, NativeModules } from 'react-native';
import { xmCarUIShortFont, xmCarUIShortSpace } from '../../../utils/bigScreen';
import { ThemeContext } from '../../../context/themeContext';
import GlobalText from '../../../components/GlobalText';
import { Touch } from '@xmly/rn-components';
import UnsubscribeConfirmManager from './UnsubscribeConfirmManager';
import requestAIChannelUnsubscribe from '../../../services/requestAIChannelUnsubscribe';
import useAIChannel from '../../../models/AIChannel';
import { AccountGetUserInfoData } from '../../../types/accountGetUserInfoData';
import NativeLog from '../../../specs/NativeLog';
import NativeAccount from '../../../specs/NativeAccount';

const UnsubscribeConfirmDialog: React.FC = () => {
  const theme = useContext(ThemeContext);
  const [visible, setVisible] = useState(false);
  const [radioId, setRadioId] = useState('');
  const { fetchMyChannels, fetchRecommendChannels} = useAIChannel();
  const [dialogText, setDialogText] = useState('是否取消关注该频道？');

  useEffect(() => {
    const handleChange = async ({ visible, radioId, creatorUid }: { visible: boolean, radioId: string, creatorUid: string }) => {
      setVisible(visible);
      setRadioId(radioId);
      const res: AccountGetUserInfoData = await NativeAccount.getUserInfo()
      NativeLog.d("airadio_dialog", `handleChange radioId = ${radioId}, creatorUid = ${creatorUid}, res.uid = ${res.uid}`)
      if (res.uid.toString() == creatorUid) {
        setDialogText('取消关注将导致该频道永久删除，是否取消关注？');
      } else {
        setDialogText('是否取消关注该频道？');
      }
    };

    UnsubscribeConfirmManager.on('change', handleChange);

    return () => {
      UnsubscribeConfirmManager.removeListener('change', handleChange);
    };
  }, []);

  const handleCancel = () => {
    UnsubscribeConfirmManager.hide();
  };

  const handleConfirm = async () => {
    UnsubscribeConfirmManager.hide();
    
    const response = await requestAIChannelUnsubscribe(radioId)
    const result = typeof response === 'string' ? JSON.parse(response) : response;
    NativeLog.d("aichannel_list", '当前取消关注状态码, status = ' + result.status);
    if (result.status === 200) {
      NativeLog.d("aichannel_list", '取消关注成功，重新刷新电台列表');
      fetchMyChannels(true);
      fetchRecommendChannels(true);
    } else {
      NativeLog.d("airadio_create", "Modal: 取消关注失败")
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <View style={[styles.mask, { backgroundColor: theme.aichannel_subscribe_dialog_bg_color }]}> 
        <View style={[styles.container, { backgroundColor: theme.dialog_content_bg_color }]}> 
          <GlobalText style={[styles.title, { color: theme.titleColor }]}> 
            {dialogText}
          </GlobalText>
          <View style={styles.buttonRow}>
            <Touch
              style={[styles.confirmButton, { backgroundColor: '#FF4C4C' }]}
              activeOpacity={1}
              onPress={handleConfirm}
            >
              <GlobalText style={[styles.confirmText, { color: '#fff' }]}>取消关注</GlobalText>
            </Touch>
            <Touch
              style={[styles.cancelButton, { backgroundColor: theme.dialog_button_color }]}
              activeOpacity={1}
              onPress={handleCancel}
            >
              <GlobalText style={[styles.cancelText, { color: theme.titleColor }]}>我再想想</GlobalText>
            </Touch>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  mask: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '44%',
    borderRadius: xmCarUIShortSpace(16),
    paddingHorizontal: xmCarUIShortSpace(68),
    paddingTop: xmCarUIShortSpace(68),
    paddingBottom: xmCarUIShortSpace(32),
    alignItems: 'center',
  },
  title: {
    fontSize: xmCarUIShortFont(32),
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: xmCarUIShortSpace(56),
  },
  buttonRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    marginTop: xmCarUIShortSpace(10),
  },
  confirmButton: {
    flex: 1,
    height: xmCarUIShortSpace(72),
    borderRadius: xmCarUIShortSpace(8),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: xmCarUIShortSpace(24),
  },
  cancelButton: {
    flex: 1,
    height: xmCarUIShortSpace(72),
    borderRadius: xmCarUIShortSpace(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmText: {
    fontSize: xmCarUIShortFont(28),
    fontWeight: '500',
  },
  cancelText: {
    fontSize: xmCarUIShortFont(28),
    fontWeight: '500',
  },
});

export default UnsubscribeConfirmDialog; 