import React, { useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';

// Track类型定义
export interface Track {
  id: string | number;
  cover: any; // require 图片
  title: string;
  album: string
  duration: string; // 时长，如 "88分钟"
  category: string; // 声音类型
  isVip?: boolean;
  showPlay?: boolean;
}

// 底部操作按钮类型
export interface TrackActionButton {
  label: string;
  onPress: () => void;
}

// 组件Props
export interface TrackRecommendationListProps {
  icon: any;
  title: string;
  tracks: Track[];
  actions?: TrackActionButton[];
}

const TrackRecommendationList: React.FC<TrackRecommendationListProps> = ({ icon, title, tracks, actions }) => {
  const { height: windowHeight } = useWindowDimensions();
  const POPUP_WIDTH = 900;
  const POPUP_HEIGHT = Math.round(windowHeight * 0.8);

  // 性能优化: getItemLayout
  const getItemLayout = useCallback((_: any, index: number) => ({
    length: 160, // 增加高度以匹配实际内容
    offset: 160 * index,
    index,
  }), []);

  // 性能优化: keyExtractor
  const keyExtractor = useCallback((item: Track) => String(item.id), []);

  // 渲染Track项
  const renderItem = useCallback(({ item, index }: { item: Track; index: number }) => (
    <View style={styles.itemContainer}>
      {/* 序号 */}
      <View style={styles.indexBox}>
        <Text style={[styles.indexText, index < 3 && styles.indexTop]}>{index + 1}</Text>
      </View>
      {/* 封面+角标+播放按钮 */}
      <View style={styles.coverWrapper}>
        <Image 
          source={item.cover} 
          style={styles.cover} 
          resizeMode="cover"
          fadeDuration={0} // 禁用图片淡入效果
        />
        {item.isVip && (
          <View style={styles.vipCorner}>
            <Text style={styles.vipCornerText}>VIP</Text>
          </View>
        )}
        {item.showPlay && (
          <TouchableOpacity style={styles.playOverlayBtn} activeOpacity={0.7}>
            <View style={styles.playCircle}>
              <Text style={styles.playIcon}>▶</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
      {/* 信息区 */}
      <View style={styles.infoBox}>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.albumText} numberOfLines={1}>专辑：{item.album}</Text>
          <Text style={styles.timeRow} numberOfLines={1}>
            <Text style={styles.clockIcon}>⏱</Text> {item.duration}
          </Text>
        </View>
      </View>
    </View>
  ), []);

  return (
    <View style={[styles.container, { width: POPUP_WIDTH, maxHeight: POPUP_HEIGHT }]}>
      {/* 顶部icon+标题 */}
      <View style={styles.header}>
        <Image source={icon} style={styles.icon} resizeMode="contain" />
        <Text style={styles.headerTitle}>{title}</Text>
      </View>
      {/* Track列表 */}
      <FlatList
        data={tracks}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemLayout={getItemLayout}
        showsVerticalScrollIndicator={false}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        removeClippedSubviews={true}
        maxToRenderPerBatch={5}
        windowSize={5}
        initialNumToRender={5}
        updateCellsBatchingPeriod={50}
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
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    justifyContent: 'center',
  },
  icon: {
    width: 56,
    height: 56,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#222',
  },
  list: {
    flexGrow: 0,
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 8,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 0,
    paddingVertical: 20,
    paddingHorizontal: 22,
    marginBottom: 8,
    height: 160, // 固定高度以匹配getItemLayout
  },
  indexBox: {
    width: 56,
    alignItems: 'center',
    marginRight: 18,
  },
  indexText: {
    fontSize: 32,
    color: '#464652',
    fontWeight: 'bold',
  },
  indexTop: {
    color: '#464652',
  },
  coverWrapper: {
    width: 120,
    height: 120,
    marginRight: 28,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cover: {
    width: 120,
    height: 120,
    borderRadius: 12,
    backgroundColor: '#EEE',
  },
  vipCorner: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: '#FF8C4B',
    borderTopLeftRadius: 12,
    borderBottomRightRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 0,
    zIndex: 2,
  },
  vipCornerText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  playOverlayBtn: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    width: 36,
    height: 36,
    zIndex: 1,
  },
  playCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIcon: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 2,
  },
  infoBox: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    minWidth: 0,
  },
  title: {
    fontSize: 26,
    color: '#222',
    marginBottom: 12,
    maxWidth: 400,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  albumText: {
    fontSize: 20,
    color: '#888',
    marginRight: 32,
    maxWidth: 260,
  },
  timeRow: {
    fontSize: 20,
    color: '#B0B0B0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  clockIcon: {
    fontSize: 20,
    color: '#B0B0B0',
    marginRight: 6,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 10,
    marginBottom: 2,
    paddingHorizontal: 2,
  },
  actionBtn: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginRight: 16,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    alignItems: 'center',
  },
  actionText: {
    fontSize: 18,
    color: '#222',
    fontWeight: '600',
  },
});

// “找声音”意图的反馈结果列表组件
export default React.memo(TrackRecommendationList); 