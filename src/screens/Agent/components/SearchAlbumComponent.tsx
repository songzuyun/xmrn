import React, { useContext } from 'react';
import { View, Text, Image, StyleSheet, FlatList, TouchableOpacity, useWindowDimensions, NativeModules } from 'react-native';
import { xmCarUIEle, xmCarUIFix, xmCarUIFont, xmCarUIHSpace, xmCarUIIcon, xmCarUIShortFont, xmCarUIVSpace } from '../../../utils/bigScreen';
import { ThemeContext } from '../../../context/themeContext';
import { FastImage, BetterImage } from '@xmly/rn-components'
import icon_cover_light from "../../../appImages/icon_cover_light";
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

interface SearchAlbumComponentProps {
  icon: any;
  title: string;
  items: Item[];
  actions?: ActionButton[];
  onItemPress?: (item: Item) => void;
}

const SearchAlbumComponent: React.FC<SearchAlbumComponentProps> = ({ icon, title, items, actions, onItemPress }) => {
  const theme = useContext(ThemeContext);
  const { height: windowHeight } = useWindowDimensions();
  const NUM_COLUMNS = 4;
  const CARD_GAP = 50;
  const CONTAINER_PADDING = 20;
  const CARD_SIZE = 208; // 固定卡片宽度
  const SEQ_OVERFLOW = 24;

  const ROW_GAP = 60; // 行间距

  // 计算实际每个卡片占用的总宽度（包括序号溢出空间）
  const CARD_TOTAL_WIDTH = CARD_SIZE + SEQ_OVERFLOW;
  // 根据卡片实际占用宽度计算弹窗宽度
  const POPUP_WIDTH = (CARD_TOTAL_WIDTH * NUM_COLUMNS) + (CARD_GAP * (NUM_COLUMNS - 1)) + (CONTAINER_PADDING * 2);
  const POPUP_HEIGHT = Math.round(windowHeight * 0.60 + 180);

  // 专辑卡片点击逻辑
  const handleAlbumPress = (item: Item, index: number) => {
    onItemPress && onItemPress(item);
  };

  // 渲染专辑卡片
  const renderAlbum = ({ item, index }: { item: Item; index: number }) => {
    const isLastInRow = (index + 1) % NUM_COLUMNS === 0;
    return (
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => handleAlbumPress(item, index)}
        style={[
          styles.albumCardWrapper,
          { width: xmCarUIFix(CARD_TOTAL_WIDTH) },
          !isLastInRow && { marginRight: CARD_GAP },
          { marginBottom: ROW_GAP }
        ]}
      >
        <View style={[styles.albumCard, { width: xmCarUIFix(CARD_SIZE + 24) }]}>
          <View style={[styles.coverWrapper, { width: xmCarUIFix(CARD_SIZE), height: xmCarUIFix(CARD_SIZE) }]}>
            <FastImage
              style={[
                styles.coverMask,
                {
                  tintColor: theme.cover_mask_color,
                  width: xmCarUIEle(42)
                }
              ]}
              resizeMode='cover'
              source={icon_cover_light}
            />
            <Image source={{ uri: item.cover }} style={styles.cover} resizeMode="cover" />
            {item.isVip && <View style={styles.vipBadge}><Text style={styles.vipText}>VIP</Text></View>}
            <View style={styles.playBtn}>
              <Text style={styles.playIcon}>▶</Text>
            </View>
            <View style={[styles.albumIndex, { backgroundColor: theme.agent_dialog_bg_color }, { borderColor: theme.agent_dialog_bg_color }]}><Text style={[styles.indexText, { color: theme.listColor }]}>{index + 1}</Text></View>
          </View>
          <Text style={[styles.albumTitle, { maxWidth: CARD_SIZE }, { color: theme.listColor }]} numberOfLines={2}>{item.title}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { width: xmCarUIFix(POPUP_WIDTH), height: xmCarUIFix(POPUP_HEIGHT) }]}>
      <View style={{ paddingBottom: xmCarUIHSpace(160) }}>
        <FlatList
          data={items}
          renderItem={renderAlbum}
          keyExtractor={item => String(item.id)}
          numColumns={4}
          scrollEnabled={true}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[
            styles.albumList,
            { paddingVertical: CONTAINER_PADDING } // 添加垂直内边距
          ]}
        />
      </View>
      {/* 底部操作按钮 */}
      {actions && actions.length > 0 && (
        <View style={styles.actionsRow}>
          {actions.map((btn, idx) => (
            <TouchableOpacity
              key={btn.label + idx}
              style={[styles.actionBtn, { backgroundColor: theme.agent_dialog_btn_color }]}
              style={[styles.actionBtn, { backgroundColor: theme.agent_dialog_btn_color }]}
              activeOpacity={0.7}
              onPress={btn.onPress}
            >
              <Text style={[styles.actionText, { color: theme.listColor }]}>{btn.label}</Text>
              <Text style={[styles.actionText, { color: theme.listColor }]}>{btn.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: xmCarUIFix(12),
    paddingTop: xmCarUIHSpace(20),
    alignSelf: 'center',
    alignSelf: 'center',
    backgroundColor: 'transparent',
  },
  albumList: {
    // marginBottom: xmCarUIVSpace(16),
    // paddingTop: xmCarUIVSpace(22),
  },
  row: {
    flexDirection: 'row',
    marginBottom: xmCarUIVSpace(16),
  },
  albumCardWrapper: {
    alignItems: 'flex-start',
  },
  albumCard: {
    alignItems: 'center',
    borderRadius: xmCarUIFix(18),
    backgroundColor: 'transparent',
  },
  coverWrapper: {
    borderRadius: xmCarUIFix(12),
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: xmCarUIFix(16)
  },
  cover: {
    width: '100%',
    height: '100%',
    borderRadius: xmCarUIFix(18),
    resizeMode: 'cover',
  },
  vipBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: '#FF8C4B',
    borderTopLeftRadius: xmCarUIFix(18),
    borderBottomRightRadius: xmCarUIFix(12),
    paddingHorizontal: xmCarUIHSpace(12),
    paddingVertical: xmCarUIVSpace(6),
    zIndex: 2,
    minWidth: xmCarUIFix(44),
    alignItems: 'center',
    justifyContent: 'center',
  },
  vipText: {
    fontSize: xmCarUIShortFont(16),
    color: '#fff',
    fontWeight: 'bold',
    letterSpacing: xmCarUIHSpace(1),
  },
  playBtn: {
    position: 'absolute',
    left: xmCarUIHSpace(24),
    bottom: xmCarUIVSpace(24),
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: xmCarUIFix(20),
    width: xmCarUIFix(40),
    height: xmCarUIFix(40),
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  playIcon: {
    color: '#131313',
    fontSize: xmCarUIIcon(22),
    fontWeight: 'bold',
    marginLeft: xmCarUIHSpace(2),
  },
  albumIndex: {
    position: 'absolute',
    top: xmCarUIVSpace(-22),
    right: xmCarUIHSpace(-22),
    borderRadius: xmCarUIFix(24),
    width: xmCarUIFix(48),
    height: xmCarUIFix(48),
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
    borderWidth: xmCarUIFix(1),
  },
  indexText: {
    fontSize: xmCarUIShortFont(30),
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
    textAlignVertical: 'center', // Android 垂直居中
    justifyContent: 'center', // iOS 垂直居中（需配合父容器）
  },
  albumTitle: {
    fontSize: xmCarUIShortFont(24),
    fontWeight: '600',
    // marginBottom: xmCarUIVSpace(60),
  },
  actionsRow: {
    flexDirection: 'row',
    // justifyContent: 'flex-start',
    position: 'absolute',
    bottom: xmCarUIVSpace(1),
    paddingVertical: xmCarUIFix(40),
  },
  actionBtn: {
    borderRadius: 12,
    shadowColor: '#3146AC',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 4, // Android阴影
    paddingVertical: xmCarUIVSpace(16),
    paddingHorizontal: xmCarUIVSpace(32),
    marginRight: xmCarUIVSpace(32),
    paddingHorizontal: xmCarUIVSpace(32),
    marginRight: xmCarUIVSpace(32),
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    fontSize: xmCarUIFont(22),
    fontWeight: '500',
    textAlign: 'center'
  },
  coverMask: {
    position: 'absolute',
    zIndex: 1,
    height: '100%',
    right:xmCarUIVSpace(-26),
  }
});

// “找专辑”意图的反馈结果列表组件
export default React.memo(SearchAlbumComponent); 