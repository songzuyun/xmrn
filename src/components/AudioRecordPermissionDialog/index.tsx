import React, { useContext } from 'react';
import { Modal, View, StyleSheet, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
import GlobalText from '../GlobalText';
import { ThemeContext } from '../../context/themeContext';

interface AudioRecordPermissionDialogProps {
  visible: boolean;
  onClose: () => void;
}

const AudioRecordPermissionDialog: React.FC<AudioRecordPermissionDialogProps> = ({
  visible,
  onClose,
}) => {
  const theme = useContext(ThemeContext);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.container, { backgroundColor: '#fff' }]}>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={1}>
                <GlobalText style={{ fontSize: 40, color: '#131313' }}>×</GlobalText>
              </TouchableOpacity>
              <GlobalText style={[styles.title, { color: '#131313' }]}>录音权限未开启</GlobalText>
              <GlobalText style={[styles.message, { color: '#444444' }]}>{`需要开启麦克风权限，以实现\n语音搜索功能，可在车机设置中开启权限`}</GlobalText>
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: '#FF4444' }]}
                onPress={onClose}
                activeOpacity={1}
              >
                <GlobalText style={styles.confirmText}>知道了</GlobalText>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: 600,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingTop: 42,
    paddingBottom: 42,
    alignItems: 'center',
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    left: 12,
    top: 12,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 24,
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 40,
  },
  confirmBtn: {
    width: '50%',
    height: 60,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default AudioRecordPermissionDialog; 