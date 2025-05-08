import React, { memo } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, FlatList } from 'react-native';
import { xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import ic_aichannel_item_playing from '../../appImages/ic_aichannel_item_playing';
import GlobalText from '../GlobalText';

/**
 * Interface for individual channel part item data
 */
interface ChannelPartItem {
  id: string | number;
  title: string;
  selected?: boolean;
}

/**
 * Props interface for the AIChannelPartList component
 */
interface AIChannelPartListProps {
  items: ChannelPartItem[];
  onItemPress?: (item: ChannelPartItem) => void;
  selectedId?: string | number;
}

/**
 * A numbered list component that displays AI channel parts with selection support
 */
const AIChannelPartList: React.FC<AIChannelPartListProps> = ({ 
  items, 
  onItemPress,
  selectedId 
}) => {
  console.log('AIChannelPartList 被重新绘制。。。。');
  const renderItem = ({ item, index }: { item: ChannelPartItem; index: number }) => (
    <TouchableOpacity
      style={[
        styles.itemContainer,
      ]}
      onPress={() => onItemPress?.(item)}
    >
      <View style={styles.itemIndex}>
        {selectedId === item.id ? (
          <Image 
            source={ic_aichannel_item_playing}
            style={styles.playingIcon}
          />
        ) : (
          <GlobalText style={styles.number}>
            {index + 1}
          </GlobalText>
        )}
      </View>

      <GlobalText 
        style={[
          styles.title,
          selectedId === item.id && styles.selectedText
        ]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {item.title}
      </GlobalText>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        style={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  listContainer: {
    flex: 1,
  },
  itemContainer: {
    flexDirection: 'row',
    height: xmCarUIShortSpace(120),
    alignItems: 'center',
  },
  itemIndex: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontSize: xmCarUIShortFont(28),
    fontWeight: '500',
    color: '#2C2C3C',
    textAlign: 'center',
    lineHeight: xmCarUIShortSpace(48),
  },
  playingIcon: {
    width: xmCarUIShortSpace(32),
    height: xmCarUIShortSpace(24),
    alignSelf: 'center',
  },
  title: {
    marginLeft: xmCarUIShortSpace(16),
    fontSize: xmCarUIShortFont(28),
    color: '#2C2C3C',
    flex: 1,
    lineHeight: xmCarUIShortSpace(120),
    textAlignVertical: 'center',
  },
  selectedText: {
    color: '#FF4444',
  },
});

export default memo(AIChannelPartList); 