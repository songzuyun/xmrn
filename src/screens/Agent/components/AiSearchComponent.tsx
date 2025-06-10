import React, { useContext, useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, FlatList, TouchableOpacity, useWindowDimensions, ImageSourcePropType, NativeModules } from 'react-native';
import { xmCarUIEle, xmCarUIFix, xmCarUIFont, xmCarUIHSpace, xmCarUIIcon, xmCarUIShortFont, xmCarUIVSpace } from '../../../utils/bigScreen';
import { ThemeContext } from '../../../context/themeContext';
import { FastImage } from '@xmly/rn-components';
import icon_cover_light from '../../../appImages/icon_cover_light';
import NativeRNAudioPlayer from '../../../specs/NativeRNAudioPlayer';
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

interface AiSearchComponentProps {
  icon: any;
  title: string;
  reply: string;
  items: Item[];
  actions?: ActionButton[];
  onItemPress?: (item: Item) => void;
}

const AiSearchComponent: React.FC<AiSearchComponentProps> = ({ reply, items, actions, onItemPress }) => {
  const theme = useContext(ThemeContext);
  const { height, width } = useWindowDimensions();
  const [popupWidth, setPopupWidth] = useState(0);
  const CARD_GAP = 50;         // 卡片之间的间距
  const CARD_SIZE = 208;       // 固定卡片宽度
  const SEQ_OVERFLOW = 26;     // 序号溢出空间
  const CONTAINER_PADDING = 20; // 容器内边距
  const POPUP_HEIGHT = CARD_SIZE + SEQ_OVERFLOW + 74 + 16;
  // 计算弹窗宽度
  useEffect(() => {
    const calculatePopupWidth = () => {
      const NUM_COLUMNS = width > height ? 4 : 3;
      const CARD_TOTAL_WIDTH = CARD_SIZE + SEQ_OVERFLOW;
      return (CARD_TOTAL_WIDTH * NUM_COLUMNS) + (CARD_GAP * (NUM_COLUMNS - 1)) + (CONTAINER_PADDING * 2);
    };

    setPopupWidth(calculatePopupWidth());
  }, [width, height]);
  const handleItemPress = (item: Item, index: number) => {
    // 这里处理点击后的业务逻辑
    onItemPress && onItemPress(item);
  };

  // 渲染专辑卡片
  const renderAlbum = ({ item, index }: { item: Item; index: number }) => {
    const isLastInRow = index === items.length - 1;
    return (
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => handleItemPress(item, index)}
        style={[
          { width: xmCarUIFix(232) },
          !isLastInRow && { marginRight: CARD_GAP }
        ]}
      >
        <View style={[{ width: xmCarUIFix(232) }]}>
          <View style={[{ width: xmCarUIFix(208), height: xmCarUIFix(CARD_SIZE) }]}>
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
            <View style={[styles.albumIndex, { backgroundColor: theme.dialog_content_bg_color }, { borderColor: theme.agent_dialog_superscript_bg_color }]}><Text style={[styles.indexText, { color: theme.listColor }]}>{index + 1}</Text></View>
          </View>
          <Text style={[styles.albumTitle, { maxWidth: CARD_SIZE }, { color: theme.listColor }]} numberOfLines={2}>{item.title}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[{ width: xmCarUIFix(popupWidth), height: xmCarUIFix(POPUP_HEIGHT) }]}>
      <FlatList
        data={items}
        renderItem={renderAlbum}
        keyExtractor={item => String(item.id)}
        horizontal={true}               // 开启横向滚动
        scrollEnabled={true}
        showsHorizontalScrollIndicator={false} // 隐藏横向滚动条
        contentContainerStyle={[{ paddingTop: SEQ_OVERFLOW }]}
        extraData={theme}
      />
    </View>
  );
};
const styles = StyleSheet.create({
  cover: {
    width: '100%',
    height: '100%',
    borderRadius: xmCarUIFix(12),
    resizeMode: 'cover',
  },
  vipBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: '#FF8C4B',
    borderTopLeftRadius: xmCarUIFix(12),
    borderBottomRightRadius: xmCarUIFix(12),
    paddingHorizontal: xmCarUIFix(12),
    paddingVertical: xmCarUIFix(6),
    zIndex: 2,
    minWidth: xmCarUIFix(44),
    alignItems: 'center',
    justifyContent: 'center',
  },
  vipText: {
    fontSize: xmCarUIFont(16),
    color: '#fff',
    fontWeight: 'bold',
    letterSpacing: xmCarUIFont(1),
  },
  playBtn: {
    position: 'absolute',
    left: xmCarUIFix(16),
    bottom: xmCarUIFix(16),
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
  },
  albumIndex: {
    position: 'absolute',
    top: xmCarUIFix(-24),
    right: xmCarUIFix(-24),
    borderRadius: xmCarUIFix(24),
    width: xmCarUIFix(48),
    height: xmCarUIFix(48),
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
    borderWidth: xmCarUIFix(2),
  },
  indexText: {
    color: '#222',
    fontSize: xmCarUIFont(30),
    fontWeight: 'bold',
  },
  albumTitle: {
    fontSize: xmCarUIShortFont(24),
    marginTop: xmCarUIVSpace(16),
    height: xmCarUIFix(74)
  },
  coverMask: {
    position: 'absolute',
    zIndex: 1,
    height: '100%',
    right: xmCarUIVSpace(-26),
  }
});

// "ai问答"意图的反馈结果列表组件
export default React.memo(AiSearchComponent); 