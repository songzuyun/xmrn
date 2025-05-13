import React, { memo, useEffect, useRef, useState, useCallback, useContext } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, FlatList, NativeModules } from 'react-native';
import { xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { AI_CHANNEL_STATUS, useWebSocket } from '../../context/webSocketService';
import { ThemeContext } from '../../context/themeContext';
import useRNImage from '../../hooks/useRNImage';
/**
 * Interface for individual channel part item data
 */
interface ChannelPartItem {
  id: string | number;
  title: string;
  selected?: boolean;
}

/**
 * A numbered list component that displays AI channel parts with selection support
 */
const AIChannelPartList: React.FC = () => {
  const [selectedPartId, setSelectedPartId] = useState<string | number>();
  const { aiChannelInfoStatus } = useWebSocket();
  const theme = useContext(ThemeContext)
  const themeImages = useRNImage()

  // Sample data - in a real app, this would come from an API or props
  const samplePartData: ChannelPartItem[] = [
    { id: '1', title: '哪吒2被曝字幕有翻译问题' },
    { id: '2', title: '普京公开称支持俄乌停火提议' },
    { id: '3', title: '"忍龙"到底是不是原始版本' },
    { id: '4', title: '2025版中国龙银质纪念币将发行' },
    { id: '5', title: '宇宙番外篇之MBTI守则：F' },
    { id: '6', title: '宇宙番外篇之MBTI守则：真' },
    { id: '7', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '8', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '9', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '10', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '11', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '12', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '13', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '14', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '15', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '16', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '17', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '18', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '19', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '20', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '21', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '22', title: '宇宙番外篇之MBTI守则：焦' },
    { id: '23', title: '宇宙番外篇之MBTI守则：焦' },
  ];

  const handlePartPress = useCallback((item: ChannelPartItem) => {
    setSelectedPartId(item.id);
  }, []);

  if (aiChannelInfoStatus == AI_CHANNEL_STATUS.LOADING) {
    console.log('airadio_create', "AIChannelPlayerInfo 是否正在加载中。。。: " + aiChannelInfoStatus);
    return (
      <View style={styles.loadingContainer}>
        <GlobalText style={styles.loadingText}>加载中...</GlobalText>
      </View>
    );
  }

  console.log('AIChannelPartList 被重新绘制。。。。');
  const renderItem = ({ item, index }: { item: ChannelPartItem; index: number }) => (
    <TouchableOpacity
      style={[
        styles.itemContainer,
      ]}
      onPress={() => handlePartPress(item)}
    >
      <View style={styles.itemIndex}>
        {selectedPartId === item.id ? (
          <Image 
            source={themeImages.ic_aichannel_item_playing}
            style={styles.playingIcon}
          />
        ) : (
          <GlobalText style={[styles.number, {color: theme.aichannel_player_list_number_color}]}>
            {index + 1}
          </GlobalText>
        )}
      </View>

      <GlobalText 
        style={[
          styles.title,
          {color: theme.aichannel_player_list_title_color},
          selectedPartId === item.id && styles.selectedText
        ]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {item.title}
      </GlobalText>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container]}>
      <FlatList
        data={samplePartData}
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
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: xmCarUIShortSpace(35),
    color: '#2C2C3C',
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