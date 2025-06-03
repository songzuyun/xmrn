import React, { useCallback, useContext } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { xmCarUIFix, xmCarUIFont, xmCarUIHSpace, xmCarUIIcon, xmCarUIPic, xmCarUIShortFont, xmCarUIVSpace } from '../../../utils/bigScreen';
import { ThemeContext } from '../../../context/themeContext';
import NativeRNAudioPlayer from '../../../specs/NativeRNAudioPlayer';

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

// 底部操作按钮类型
export interface ItemActionButton {
  label: string;
  onPress: () => void;
}

// 组件Props
export interface OneKeyListenCompontProps {
  icon: any;
  title: string;
  items: Item[];
  actions?: ItemActionButton[];
}

const OneKeyListenCompont: React.FC<OneKeyListenCompontProps> = ({ icon, title, items, actions }) => {
  const theme = useContext(ThemeContext);
  const { height: windowHeight } = useWindowDimensions();
  const POPUP_WIDTH = 900;
  const POPUP_HEIGHT = Math.round(windowHeight * 0.8);

  // 播放逻辑：点击 item 时触发
  const handleItemPress = useCallback(
    (item: Item, index: number) => () => {
      // TODO: 在这里实现播放逻辑
      console.log('播放音频:', item, '索引:', index);
      NativeRNAudioPlayer.playWithTrack(item.id, item.albumId, 'agent').then((res: any) => {
        console.log('playWithTrack success', res)
      }).catch((err: any) => {
        console.log('playWithTrack error', err)
      })
    },
    []
  );

  // 性能优化: getItemLayout
  const getItemLayout = useCallback((_: any, index: number) => ({
    length: 160, // 增加高度以匹配实际内容
    offset: 160 * index,
    index,
  }), []);

  // 性能优化: keyExtractor
  const keyExtractor = useCallback((item: Item) => String(item.id), []);

  // 渲染Track项
  const renderItem = useCallback(({ item, index }: { item: Item; index: number }) => (
    <TouchableOpacity
      style={[styles.itemContainer]}
      activeOpacity={1}
      onPress={handleItemPress(item, index)}
    >
      {/* 序号 */}
      <View style={styles.indexBox}>
        <Text style={[styles.indexText, index < 3 && styles.indexTop, { color: theme.listColor }]}>{index + 1}</Text>
      </View>
      {/* 封面+角标+播放按钮 */}
      <View style={styles.coverWrapper}>
        <Image
          source={{ uri: item.cover }}
          style={styles.cover}
          resizeMode="cover"
          fadeDuration={0} // 禁用图片淡入效果
        />
        {item.isVip && (
          <View style={styles.vipCorner}>
            <Text style={styles.vipCornerText}>VIP</Text>
          </View>
        )}
        <TouchableOpacity style={styles.playOverlayBtn} activeOpacity={0.7}>
          <View style={styles.playCircle}>
            <Text style={styles.playIcon}>▶</Text>
          </View>
        </TouchableOpacity>
      </View>
      {/* 信息区 */}
      <View style={styles.infoBox}>
        <Text style={[styles.title, { color: theme.listColor }]} numberOfLines={1}>{item.title}</Text>
        <View style={styles.metaRow}>
          <Text style={[styles.albumText, { color: theme.regularTextColor }]} numberOfLines={1}>专辑：{item.albumTitle}</Text>
          <Text style={[styles.timeRow, { color: theme.regularTextColor }]} numberOfLines={1}>
            <Text style={[styles.clockIcon, { color: theme.regularTextColor }]}>⏱</Text> {item.duration}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  ), [handleItemPress]);

  return (
    <View style={[styles.container, { width: POPUP_WIDTH, maxHeight: POPUP_HEIGHT }]}>
      <View style={{ paddingBottom: xmCarUIHSpace(110) }}>
        <FlatList
          data={items}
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
      </View>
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
              <Text style={[styles.actionText, , { color: theme.listColor }]}>{btn.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
  },
  list: {
    flexGrow: 0,
    marginBottom: xmCarUIVSpace(12),
  },
  listContent: {
    paddingBottom: xmCarUIVSpace(8),
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 0,
    paddingVertical: xmCarUIVSpace(20),
    paddingHorizontal: xmCarUIHSpace(22),
    marginBottom: xmCarUIVSpace(8),
    height: xmCarUIFix(160), // 固定高度以匹配getItemLayout
  },
  indexBox: {
    width: xmCarUIFix(48),
    alignItems: 'center',
    marginRight: xmCarUIHSpace(24),
  },
  indexText: {
    fontSize: xmCarUIShortFont(32),
    fontWeight: 'bold',
  },
  indexTop: {
    color: '#464652',
  },
  coverWrapper: {
    width: xmCarUIPic(126),
    height: xmCarUIPic(126),
    marginRight: xmCarUIHSpace(24),
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cover: {
    width: xmCarUIPic(126),
    height: xmCarUIPic(126),
    borderRadius: xmCarUIFix(6),
    backgroundColor: '#EEE',
  },
  vipCorner: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: '#FF8C4B',
    borderTopLeftRadius: xmCarUIFix(12),
    borderBottomRightRadius: xmCarUIFix(24),
    paddingHorizontal: xmCarUIHSpace(12),
    paddingVertical: 0,
    zIndex: 2,
  },
  vipCornerText: {
    color: '#fff',
    fontSize: xmCarUIFont(18),
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  playOverlayBtn: {
    position: 'absolute',
    left: xmCarUIHSpace(8),
    bottom: xmCarUIVSpace(8),
    width: xmCarUIIcon(36),
    height: xmCarUIIcon(36),
    zIndex: 1,
  },
  playCircle: {
    width: xmCarUIIcon(40),
    height: xmCarUIIcon(40),
    borderRadius: xmCarUIFix(20),
    backgroundColor: 'rgba(255,255,255,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIcon: {
    color: '#131313',
    fontSize: xmCarUIIcon(20),
    fontWeight: 'bold',
    marginLeft: xmCarUIHSpace(2),
  },
  infoBox: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    minWidth: 0,
  },
  title: {
    fontSize: xmCarUIShortFont(26),
    marginBottom: xmCarUIVSpace(8),
    // maxWidth: xmCarUIFix(400),
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  albumText: {
    width: xmCarUIFix(210),
    fontSize: xmCarUIFont(24),
    marginRight: xmCarUIHSpace(32),
    maxWidth: xmCarUIFix(260),
  },
  timeRow: {
    fontSize: xmCarUIFont(24),
    flexDirection: 'row',
    alignItems: 'center',
  },
  clockIcon: {
    fontSize: xmCarUIIcon(24),
    marginRight: xmCarUIHSpace(8),
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    width: '100%',
    position: 'absolute',
    bottom: xmCarUIVSpace(1),
    paddingVertical: xmCarUIFix(40),
  },
  actionBtn: {
    borderRadius: 12,
    elevation: 3,
    paddingVertical: xmCarUIVSpace(16),
    paddingHorizontal: xmCarUIVSpace(32),
    marginRight: xmCarUIVSpace(32),
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    fontSize: xmCarUIFont(22),
    fontWeight: '600',
    textAlign: 'center'
  },
});
// "找声音"意图的反馈的一键听声音列表组件
export default React.memo(OneKeyListenCompont); 