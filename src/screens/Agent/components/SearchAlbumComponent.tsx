import React, { useCallback, useContext, useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, FlatList, TouchableOpacity, useWindowDimensions, NativeModules } from 'react-native';
import { xmCarUIEle, xmCarUIFix, xmCarUIFont, xmCarUIHSpace, xmCarUIIcon, xmCarUIShortFont, xmCarUIVSpace } from '../../../utils/bigScreen';
import { ThemeContext } from '../../../context/themeContext';
import { FastImage, BetterImage } from '@xmly/rn-components'
import icon_cover_light from "../../../appImages/icon_cover_light";
import NativeRNAudioPlayer from '../../../specs/NativeRNAudioPlayer';

import useApp from '../../../hooks/useApp';
import icon_cover_dark from '../../../appImages/icon_cover_dark';
import DarkModeContext from '../../../context/darkModeContext';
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
  const isDarkMode = useContext(DarkModeContext)
  console.log('123深浅主题值',isDarkMode)
  const { height, width } = useWindowDimensions();
  const NUM_COLUMNS = width > height ? 4 : 3;
  const CARD_GAP = 50;         // 卡片之间的间距
  const CONTAINER_PADDING = 20; // 容器内边距
  const CARD_SIZE = 208;       // 固定卡片宽度
  const SEQ_OVERFLOW = 24;     // 序号溢出空间

  const ROW_GAP = 60;          // 行间距（垂直方向）

  // 计算实际每个卡片占用的总宽度（包括序号溢出空间）
  const CARD_TOTAL_WIDTH = CARD_SIZE + SEQ_OVERFLOW;
  // 根据卡片实际占用宽度计算弹窗宽度
  const POPUP_WIDTH = (CARD_TOTAL_WIDTH * NUM_COLUMNS) + (CARD_GAP * (NUM_COLUMNS - 1)) + (CONTAINER_PADDING * 2);
  // 计算弹窗高度（确保包含两行卡片+行间距+内边距）

  const CARD_ACTUAL_HEIGHT = CARD_SIZE + SEQ_OVERFLOW + 16 + 74; // 卡片实际高度（包含底部文字间距）
  const POPUP_HEIGHT = xmCarUIFix(CARD_ACTUAL_HEIGHT * 2 + ROW_GAP + CONTAINER_PADDING);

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
          { width: xmCarUIFix(CARD_TOTAL_WIDTH) },
          !isLastInRow && { marginRight: CARD_GAP },
          index >= NUM_COLUMNS && { marginTop: xmCarUIFix(ROW_GAP) }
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
              source={isDarkMode?icon_cover_dark:icon_cover_light}
            />
            <Image source={{ uri: item.cover }} style={styles.cover} resizeMode="cover" />
            {item.isVip && <View style={styles.vipBadge}><Text style={styles.vipText}>VIP</Text></View>}
            <View style={styles.playBtn}>
              <Text style={styles.playIcon}>▶</Text>
            </View>
            <View style={[styles.albumIndex, { backgroundColor: theme.agent_dialog_bg_color }, { borderColor: theme.agent_dialog_bg_color }]}><Text style={[styles.indexText, { color: theme.listColor }]}>{index + 1}</Text></View>
          </View>
          <Text style={[styles.albumTitle, { maxWidth: CARD_SIZE }, { color: theme.agent_dialog_text_color }]} numberOfLines={2}>{item.title}</Text>
        </View>
      </TouchableOpacity>
    );
  };
 
return (
  // POPUP_HEIGHT
  // width: xmCarUIFix(POPUP_WIDTH),
  <View
    style={[
      {  height: xmCarUIFix(704) }
    ]
    }>
    <FlatList
      data={items}
      renderItem={renderAlbum}
      keyExtractor={item => String(item.id)}
      scrollEnabled={true}
      // showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.flatList,
        { paddingTop: CONTAINER_PADDING }, // 添加垂直内边距
      ]}
      extraData={isDarkMode}
    />
  </View>
);
};

const styles = StyleSheet.create({
  flatList: {
    width:'100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    // justifyContent: 'center'
  },
  albumCard: {
    alignItems: 'center',
    borderRadius: xmCarUIFix(12),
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
    left: xmCarUIHSpace(16),
    bottom: xmCarUIVSpace(14),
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
    top: xmCarUIVSpace(-24),
    right: xmCarUIHSpace(-24),
    borderRadius: xmCarUIFix(24),
    width: xmCarUIFix(48),
    height: xmCarUIFix(48),
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
    borderWidth: xmCarUIFix(2),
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
    height: xmCarUIFix(74),
    fontSize: xmCarUIShortFont(28),
    fontWeight: '600',
  },
  coverMask: {
    position: 'absolute',
    zIndex: 1,
    height: '100%',
    right: xmCarUIVSpace(-24),
  }
});

// “找专辑”意图的反馈结果列表组件
export default React.memo(SearchAlbumComponent);

