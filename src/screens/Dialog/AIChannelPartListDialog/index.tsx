import React, { memo, useContext, useState, useEffect } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, Image } from 'react-native';
import { xmCarUIShortSpace } from '../../../utils/bigScreen';
import AIChannelPartList from '../../../components/AIChannelPartList';
import GlobalText from '../../../components/GlobalText';
import ic_aichannel_partlist_dialog_close from '../../../appImages/ic_aichannel_partlist_dialog_close';
import ChannelListDialogManager from './ChannelListDialogManager';
import { ThemeContext } from '../../../context/themeContext';

const ChannelListDialog: React.FC = () => {
  const theme = useContext(ThemeContext);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleChange = ({ visible }: { visible: boolean }) => {
      setVisible(visible);
    };

    ChannelListDialogManager.on('change', handleChange);

    return () => {
      ChannelListDialogManager.removeListener('change', handleChange);
    };
  }, []);

  const handleClose = () => {
    ChannelListDialogManager.hide();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={[styles.container]}>
        <View style={[styles.content]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Image 
                source={ic_aichannel_partlist_dialog_close} 
                style={styles.closeIcon} 
                resizeMode="cover"
              />
            </TouchableOpacity>
            <GlobalText style={[styles.title, { color: theme.titleColor }]}>频道列表</GlobalText>
          </View>
          <View style={styles.listContainer}>
            <AIChannelPartList />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E7EAF0',
  },
  content: {
    width: '80%',
    height: '40%',
    borderRadius: xmCarUIShortSpace(16),
    backgroundColor: 'white',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: xmCarUIShortSpace(28),
    paddingVertical: xmCarUIShortSpace(32),
    position: 'relative',
  },
  title: {
    fontSize: xmCarUIShortSpace(32),
    fontWeight: '600',
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    left: xmCarUIShortSpace(28),
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
  },
  closeIcon: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
  },
  listContainer: {
    flex: 1,
    paddingBottom: xmCarUIShortSpace(48),
    paddingHorizontal: xmCarUIShortSpace(56),
  },
});

export default memo(ChannelListDialog); 
