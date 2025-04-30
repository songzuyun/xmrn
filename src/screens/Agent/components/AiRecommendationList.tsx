import React from 'react';
import { View, Text, Image, StyleSheet, FlatList, TouchableOpacity, useWindowDimensions, ImageSourcePropType } from 'react-native';

// 添加图片资源声明
const IMAGES = {
  albumCover: require('../../../images/img_album.png') as ImageSourcePropType,
} as const;

export interface Item {
  itemType: string;
  id: string;
  title: string;
  cover: string;
  albumId: string;
  albumTitle: string;
  trackId: string;
  trackTitle: string;
  duration: string;
  isVip: boolean;
}

export interface ActionButton {
  label: string;
  onPress: () => void;
}

interface AiRecommendationListProps {
  icon: any;
  title: string;
  info: string;
  items: Item[];
  actions?: ActionButton[];
}

const AiRecommendationList: React.FC<AiRecommendationListProps> = ({ icon, title, info, items, actions }) => {
  const { height: windowHeight } = useWindowDimensions();
  const NUM_COLUMNS = 4;
  const CARD_GAP = 30;
  const CONTAINER_PADDING = 20;
  const CARD_SIZE = 180; // 固定卡片宽度
  const SEQ_OVERFLOW = 22;

  // 计算实际每个卡片占用的总宽度（包括序号溢出空间）
  const CARD_TOTAL_WIDTH = CARD_SIZE + SEQ_OVERFLOW;
  // 根据卡片实际占用宽度计算弹窗宽度
  const POPUP_WIDTH = (CARD_TOTAL_WIDTH * NUM_COLUMNS) + (CARD_GAP * (NUM_COLUMNS - 1)) + (CONTAINER_PADDING * 2);
  const POPUP_HEIGHT = Math.round(windowHeight * 0.60);

  // 渲染专辑卡片
  const renderAlbum = ({ item, index }: { item: Item; index: number }) => {
    const isLastInRow = (index + 1) % NUM_COLUMNS === 0;
    return (
      <View style={[
        styles.albumCardWrapper,
        { width: CARD_TOTAL_WIDTH },
        !isLastInRow && { marginRight: CARD_GAP }
      ]}>
        <View style={[styles.albumCard, { width: CARD_SIZE }]}>
          <View style={[styles.coverWrapper, { width: CARD_SIZE, height: CARD_SIZE }]}>
            <Image source={IMAGES.albumCover} style={styles.cover} resizeMode="cover" />
            {item.isVip && <View style={styles.vipBadge}><Text style={styles.vipText}>VIP</Text></View>}
            <View style={styles.playBtn}>
              <Text style={styles.playIcon}>▶</Text>
            </View>
            <View style={styles.albumIndex}><Text style={styles.indexText}>{index + 1}</Text></View>
          </View>
          <Text style={[styles.albumTitle, { maxWidth: CARD_SIZE }]} numberOfLines={1}>{item.title}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { width: POPUP_WIDTH, height: POPUP_HEIGHT, maxHeight: POPUP_HEIGHT }]}>
      {/* 顶部icon+标题 */}
      <View style={styles.header}>
        <Image source={icon} style={styles.icon} resizeMode="contain" />
        <Text style={styles.headerTitle}>{title}</Text>
      </View>

      {/* 推荐文本 */}
      <View style={styles.infoBox}>
        <Text style={styles.infoText}>{info}</Text>
      </View>

      {/* 专辑网格 */}
      <FlatList
        data={items}
        renderItem={renderAlbum}
        keyExtractor={item => String(item.id)}
        numColumns={4}
        scrollEnabled={true}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.albumList}
      />
      {/* 底部操作按钮 */}
      {actions && actions.length > 0 && (
        <View style={styles.actionsRow}>
          {actions.map((btn, idx) => (
            <TouchableOpacity
              key={btn.label + idx}
              style={styles.actionBtn}
              activeOpacity={0.7}
              onPress={btn.onPress}
            >
              <Text style={styles.actionText}>{btn.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    marginVertical: 16,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    justifyContent: 'center',
  },
  icon: {
    width: 56,
    height: 56,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#222',
  },
  albumList: {
    marginBottom: 16,
    paddingTop: 22,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  albumCardWrapper: {
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  albumCard: {
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: '#fff',
  },
  coverWrapper: {
    borderRadius: 18,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cover: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
    resizeMode: 'cover',
  },
  vipBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: '#FF8C4B',
    borderTopLeftRadius: 18,
    borderBottomRightRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    zIndex: 2,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vipText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  playBtn: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  playIcon: {
    color: '#888',
    fontSize: 22,
    fontWeight: 'bold',
    marginLeft: 2,
  },
  albumIndex: {
    position: 'absolute',
    top: -22,
    right: -22,
    backgroundColor: '#F5F6F7',
    borderRadius: 24,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  indexText: {
    color: '#222',
    fontSize: 20,
    fontWeight: 'bold',
  },
  albumTitle: {
    fontSize: 17,
    color: '#222',
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 20,
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  actionBtn: {
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginRight: 12,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    alignItems: 'center',
  },
  actionText: {
    fontSize: 17,
    color: '#222',
    fontWeight: '600',
  },
  infoBox: {
    borderWidth: 1,
    borderColor: '#3A7BFF',
    borderRadius: 8,
    padding: 16,
    backgroundColor: '#F7FAFF',
    marginBottom: 20,
    alignSelf: 'center',
  },
  infoText: {
    color: '#222',
    fontSize: 15,
    lineHeight: 22,
  },
});
// “ai问答”意图的反馈结果列表组件
export default React.memo(AiRecommendationList); 