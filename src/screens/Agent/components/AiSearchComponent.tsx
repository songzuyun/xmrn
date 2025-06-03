import React, { useContext } from 'react';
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
}

const AiSearchComponent: React.FC<AiSearchComponentProps> = ({ reply, items, actions }) => {
  const theme = useContext(ThemeContext);
  const { height: windowHeight } = useWindowDimensions();
  const NUM_COLUMNS = 4;
  const CARD_GAP = 30;
  const CARD_SIZE = 208; // 固定卡片宽度
  const SEQ_OVERFLOW = 30;

  // 计算实际每个卡片占用的总宽度（包括序号溢出空间）
  const CARD_TOTAL_WIDTH = CARD_SIZE + SEQ_OVERFLOW;
  // 根据卡片实际占用宽度计算弹窗宽度
  const POPUP_WIDTH = (CARD_TOTAL_WIDTH * NUM_COLUMNS) + (CARD_GAP * (NUM_COLUMNS - 1)+ xmCarUIFix(20));
  const POPUP_HEIGHT = Math.round(windowHeight * 0.60);

  const handleItemPress = (item: Item, index: number) => {
    // 这里处理点击后的业务逻辑
    console.log('点击item:', item, 'index:', index);
    if (item.itemType === 'album') {
      NativeRNAudioPlayer.playWithAlbum(item.id, 'agent').then((res: any) => {
        console.log('playWithAlbum success', res)
      })
    }else if (item.itemType === 'track' || item.itemType === 'fragment') {
      NativeRNAudioPlayer.playWithTrack(item.id, item.albumId, 'agent').then((res: any) => {
        console.log('playWithTrack success', res)
      })
    } else {
      console.log('itemType is not album or track', item)
    }
  };

  // 渲染专辑卡片
  const renderAlbum = ({ item, index }: { item: Item; index: number }) => {
    const isLastInRow = index === items.length - 1;
    return (
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => handleItemPress(item, index)}
        style={[
          styles.albumCardWrapper,
          { width: CARD_TOTAL_WIDTH },
          !isLastInRow && { marginRight: CARD_GAP }
        ]}
      >
        <View style={[styles.albumCard, { width: CARD_SIZE }]}>
          <View style={[{ width: CARD_SIZE, height: CARD_SIZE }]}>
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
            <Image source={IMAGES.albumCover} style={styles.cover} resizeMode="cover" />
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
    <View style={[styles.container, { width: POPUP_WIDTH, maxHeight: POPUP_HEIGHT }]}>
      {/* 推荐文本 */}
      <View style={[styles.infoBox, { backgroundColor: theme.agent_dialog_recommendText_bg_color }]}>
        <Text style={styles.infoText} numberOfLines={5} >{reply}</Text>
      </View>
        {/* 专辑网格 */}
        <FlatList
          data={items}
          renderItem={renderAlbum}
          keyExtractor={item => String(item.id)}
          horizontal={true}               // 开启横向滚动
          scrollEnabled={true}
          showsHorizontalScrollIndicator={false} // 隐藏横向滚动条
          contentContainerStyle={[styles.albumList]}
        />
      {/* 底部操作按钮 */}
      {actions && actions.length > 0 && (
        <View style={[styles.actionsRow, { backgroundColor: theme.agent_dialog_bg_color }]}>
          {actions.map((btn, idx) => (
            <TouchableOpacity
              key={btn.label + idx}
              style={[styles.actionBtn, { backgroundColor: theme.agent_dialog_btn_color }]}
              activeOpacity={0.7}
              onPress={btn.onPress}
            >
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
    alignSelf: 'center',
    paddingBottom:150
  },
  albumList: {
    paddingVertical: xmCarUIVSpace(30),
  },

  albumCardWrapper: {
    alignItems: 'flex-start',
  },
  albumCard: {
    alignItems: 'center',
    borderRadius: xmCarUIFix(12),
  },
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
    left: xmCarUIFix(10),
    bottom: xmCarUIFix(10),
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: xmCarUIFix(20),
    width: xmCarUIFix(40),
    height: xmCarUIFix(40),
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: xmCarUIFix(4),
    shadowOffset: { width: 0, height: xmCarUIFix(1) },
  },
  playIcon: {
    color: '#131313',
    fontSize: xmCarUIIcon(22),
    fontWeight: 'bold',
    marginLeft: xmCarUIFix(2),
  },
  albumIndex: {
    position: 'absolute',
    top: xmCarUIFix(-22),
    right: xmCarUIFix(-22),
    borderRadius: xmCarUIFix(24),
    width: xmCarUIFix(44),
    height: xmCarUIFix(44),
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: xmCarUIFix(4),
    shadowOffset: { width: 0, height: xmCarUIFix(1) },
    borderWidth: xmCarUIFix(2),
  },
  indexText: {
    color: '#222',
    fontSize: xmCarUIFont(20),
    fontWeight: 'bold',
  },
  albumTitle: {
    fontSize: xmCarUIShortFont(24),
    marginTop: xmCarUIVSpace(16),
  },
  actionsRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-start',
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
    elevation:3, // Android阴影
    paddingVertical: xmCarUIVSpace(16),
    paddingHorizontal: xmCarUIVSpace(32),
    marginRight: xmCarUIVSpace(32),
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    fontSize: xmCarUIFont(22),
    fontWeight: '600',
  },
  infoBox: {
    width: '100%',
    borderRadius: xmCarUIFix(8),
    marginBottom: xmCarUIVSpace(20),
    alignSelf: 'center',
    paddingVertical: xmCarUIFix(20),
    paddingHorizontal: xmCarUIFix(40)
  },
  infoText: {
    color: '#222',
    fontSize: xmCarUIFont(24),
    lineHeight: xmCarUIFont(34),
  },
    coverMask: {
    position: 'absolute',
    zIndex: 1,
    height: '100%',
    right:xmCarUIVSpace(-26),
  }
});

// "ai问答"意图的反馈结果列表组件
export default React.memo(AiSearchComponent); 