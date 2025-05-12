import React, { memo } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, Image } from 'react-native';
import { xmCarUIShortSpace } from '../../../utils/bigScreen';
import AIChannelPartList from '../../../components/AIChannelPartList';
import GlobalText from '../../../components/GlobalText';
import ic_aichannel_partlist_dialog_close from '../../../appImages/ic_aichannel_partlist_dialog_close';

interface ChannelListDialogProps {
  visible: boolean;
  onClose: () => void;
  items: Array<{
    id: string | number;
    title: string;
    selected?: boolean;
  }>;
  onItemPress?: (item: { id: string | number; title: string }) => void;
  selectedId?: string | number;
}

const ChannelListDialog: React.FC<ChannelListDialogProps> = ({
  visible,
  onClose,
  items,
  onItemPress,
  selectedId,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Image 
                source={ic_aichannel_partlist_dialog_close} 
                style={styles.closeIcon} 
                resizeMode="cover"
                />
            </TouchableOpacity>
            <GlobalText style={styles.title}>频道列表</GlobalText>
          </View>
          <View style={styles.listContainer}>
            <AIChannelPartList
              items={items}
              onItemPress={onItemPress}
              selectedId={selectedId}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E7EAF0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '80%',
    height: '40%',
    backgroundColor: '#FFFFFF',
    borderRadius: xmCarUIShortSpace(16),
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
    color: '#2C2C3C',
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