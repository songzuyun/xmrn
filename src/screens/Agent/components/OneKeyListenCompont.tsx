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
import useRNImage from '../../../hooks/useRNImage';
import GlobalText from '../../../components/GlobalText';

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
  onItemPress?: (item: Item) => void;
}

const OneKeyListenCompont: React.FC<OneKeyListenCompontProps> = ({ icon, title, items, onItemPress }) => {
  const theme = useContext(ThemeContext);
  const themeImages = useRNImage()
  const { height: windowHeight } = useWindowDimensions();
  // const POPUP_WIDTH = 1000;
  const POPUP_HEIGHT = xmCarUIFix(126 + 32) * 4;

  // 播放逻辑：点击 item 时触发
  const handleItemPress = useCallback(
    (item: Item, index: number) => () => {
      onItemPress && onItemPress(item);
    },
    []
  );

  // 渲染Track项
  const renderItem = useCallback(({ item, index }: { item: Item; index: number }) => (
    <TouchableOpacity
      style={[styles.itemContainer]}
      activeOpacity={1}
      onPress={handleItemPress(item, index)}
    >
      {/* 序号 */}
      <View style={styles.indexBox}>
        <Text style={[styles.indexText, index < 3 && styles.indexTop, { color: theme.agent_dialog_text_color }]}>{index + 1}</Text>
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
        <GlobalText style={[styles.title,{ color: theme.agent_dialog_text_color }]} numberOfLines={1}>{item.title}</GlobalText>
        <View style={styles.metaRow}>
          <Text style={[styles.albumText, { color: theme.regularTextColor }]} numberOfLines={1}>专辑：{item.albumTitle}</Text>
          <Text style={[styles.timeRow, { color: theme.regularTextColor }]} numberOfLines={1}>
            <Text style={[styles.clockIcon]}>
              <Image
                style={styles.icon}
                source={themeImages.ic_clock}
              />
            </Text>
            {item.duration}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  ), [handleItemPress,theme]);

  return (
    // POPUP_HEIGHT
    <View style={[{ width: '95%', height: POPUP_HEIGHT, minWidth: '90%' }]}>
      <FlatList
        data={items}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        extraData={theme}
      />
    </View>
  );
};

const styles = StyleSheet.create({

  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 0,
    paddingRight: xmCarUIHSpace(40),
    height: xmCarUIFix(126), // 固定高度以匹配getItemLayout
    marginBottom: xmCarUIHSpace(32)
  },
  indexBox: {
    width: xmCarUIFix(48),
    alignItems: 'center',
  },
  indexText: {
    fontSize: xmCarUIShortFont(30),
    fontWeight: '600',
  },
  indexTop: {
    color: '#464652',
  },
  coverWrapper: {
    width: xmCarUIPic(126),
    height: xmCarUIPic(126),
    marginHorizontal: xmCarUIHSpace(24),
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
    width: xmCarUIIcon(40),
    height: xmCarUIIcon(40),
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
    fontSize: xmCarUIShortFont(28),
    marginBottom: xmCarUIVSpace(8),
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  albumText: {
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
    marginRight: xmCarUIHSpace(8),
  },
  icon: {
    width: xmCarUIFix(24),
    height: xmCarUIFix(24),
  }
});
// "找声音"意图的反馈的一键听声音列表组件
export default React.memo(OneKeyListenCompont); 