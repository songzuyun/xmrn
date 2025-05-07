import React, { memo } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, Image } from 'react-native';
import { xmCarUIShortSpace } from '../../../utils/bigScreen';
import AIChannelPartList from '../../../components/AIChannelPartList';
import GlobalText from '../../../components/GlobalText';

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
            <GlobalText style={styles.title}>频道列表</GlobalText>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Image source={ic_close} style={styles.closeIcon} />
            </TouchableOpacity>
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '80%',
    height: '60%',
    backgroundColor: '#FFFFFF',
    borderRadius: xmCarUIShortSpace(16),
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: xmCarUIShortSpace(24),
    paddingVertical: xmCarUIShortSpace(16),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
  },
  title: {
    fontSize: xmCarUIShortSpace(32),
    fontWeight: '500',
    color: '#2C2C3C',
  },
  closeButton: {
    padding: xmCarUIShortSpace(8),
  },
  closeIcon: {
    width: xmCarUIShortSpace(32),
    height: xmCarUIShortSpace(32),
  },
  listContainer: {
    flex: 1,
  },
});

export default memo(ChannelListDialog); 