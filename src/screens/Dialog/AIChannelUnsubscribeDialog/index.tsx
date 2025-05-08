import React, { useContext } from 'react';
import { Modal, View, StyleSheet, Image } from 'react-native';
import { xmCarUIShortFont, xmCarUIShortSpace } from '../../../utils/bigScreen';
import { ThemeContext } from '../../../context/themeContext';
import GlobalText from '../../../components/GlobalText';
import { Touch } from '@xmly/rn-components';

interface UnsubscribeConfirmDialogProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const UnsubscribeConfirmDialog: React.FC<UnsubscribeConfirmDialogProps> = ({ visible, onCancel, onConfirm }) => {
  const theme = useContext(ThemeContext);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={[styles.mask, { backgroundColor: theme.dialog_mask_color }]}> 
        <View style={[styles.container, { backgroundColor: theme.dialog_content_bg_color }]}> 
          <GlobalText style={[styles.title, { color: theme.titleColor }]}> 
            取消关注将导致该频道永久删除，是否取消关注?
          </GlobalText>
          <View style={styles.buttonRow}>
            <Touch
              style={[styles.confirmButton, { backgroundColor: '#FF4C4C' }]}
              activeOpacity={1}
              onPress={onConfirm}
            >
              <GlobalText style={[styles.confirmText, { color: '#fff' }]}>取消关注</GlobalText>
            </Touch>
            <Touch
              style={[styles.cancelButton, { backgroundColor: theme.dialog_button_color }]}
              activeOpacity={1}
              onPress={onCancel}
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
    width: '90%',
    borderRadius: xmCarUIShortSpace(24),
    paddingHorizontal: xmCarUIShortSpace(40),
    paddingVertical: xmCarUIShortSpace(48),
    alignItems: 'center',
  },
  title: {
    fontSize: xmCarUIShortFont(32),
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: xmCarUIShortSpace(56),
  },
  buttonRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  confirmButton: {
    flex: 1,
    height: xmCarUIShortSpace(88),
    borderRadius: xmCarUIShortSpace(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: xmCarUIShortSpace(24),
  },
  cancelButton: {
    flex: 1,
    height: xmCarUIShortSpace(88),
    borderRadius: xmCarUIShortSpace(16),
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