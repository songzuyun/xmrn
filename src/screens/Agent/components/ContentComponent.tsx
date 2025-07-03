import React, { useContext } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View, ScrollView, FlatList } from 'react-native';
import SearchAlbumComponent, { ActionButton } from './SearchAlbumComponent';
import OneKeyListenComponent, { ItemActionButton } from './OneKeyListenCompont';
import AiSearchComponent from './AiSearchComponent';
import type { Item } from '../index';
import { xmCarUIFix, xmCarUIFont, xmCarUIShortSpace, xmCarUIVSpace } from '../../../utils/bigScreen';
import { ThemeContext } from '../../../context/themeContext';
import iconImage from '@xmly/rn-components/dist/common/images';
import useRNImage from '../../../hooks/useRNImage';

interface ContentComponentProps {
  contentType: 'searchAlbum' | 'oneKeyListen' | 'aiSearch' | string;
  icon: any;
  title: string;
  albumItems: Item[];
  trackItems: Item[];
  aiSearchItems: Item[];
  actionButtons: ActionButton[];
  reply: string;
  onItemPress?: (item: Item) => void;
  onCancel?: () => void;
}

const ContentComponent: React.FC<ContentComponentProps> = ({
  contentType, icon, title,
  albumItems, trackItems, aiSearchItems,
  actionButtons,
  reply = '',
  onCancel,
  onItemPress
}) => {
  const theme = useContext(ThemeContext);
  const themeImages = useRNImage()
  const { height, width } = useWindowDimensions();
  const infoBoxWidth = width > height ? '100%' : '90%'
  // 根据contentType动态设置numberOfLines
  const getNumberOfLines = (type: string): number => {
    switch (type) {
      case 'searchAlbum':
        return 1;
      case 'oneKeyListen':
        return 1;
      case 'aiSearch':
        return 5;
      default:
        return 8;
    }
  };

  return (

    <ScrollView style={[{maxHeight: xmCarUIShortSpace(750)}]} showsVerticalScrollIndicator={false}>
      {/* 文本区域 */}
      < View style={[styles.infoBox, { width: infoBoxWidth }, { backgroundColor: theme.agent_dialog_recommendText_bg_color }]} >
        <Text style={[styles.infoText, { color: theme.agent_dialog_text_color }]}>{reply}</Text>
      </View >
      <View style={[styles.content]}>
        {/* 内容 */}
        {contentType === 'searchAlbum' && (
          <SearchAlbumComponent
            icon={icon}
            title={title}
            items={albumItems}
            onItemPress={onItemPress}
          />
        )}
        {contentType === 'oneKeyListen' && (
          <OneKeyListenComponent
            icon={icon}
            title={title}
            items={trackItems}
            onItemPress={onItemPress}
          />
        )}
        {contentType === 'aiSearch' && (
          <AiSearchComponent
            icon={icon}
            title={title}
            reply={reply || ''}
            items={aiSearchItems}
            onItemPress={onItemPress}
          />
        )}
      </View>
      {/* 操作 */}
      <View style={[styles.operatingButton, { backgroundColor: theme.agent_dialog_bg_color }]} >
        {
          actionButtons && actionButtons.length > 0 && (
            <FlatList
              data={actionButtons}
              horizontal={true}
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item, index) => item.label + index}
              renderItem={({ item: btn, index: idx }) => (
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: theme.agent_dialog_btn_color }]}
                  activeOpacity={0.7}
                  onPress={btn.onPress}
                >
                  <Text style={[styles.actionText, { color: theme.listColor }]}>{btn.label}</Text>
                  <Image
                    style={styles.icon}
                    source={themeImages.ic_rightArrow}
                  />
                </TouchableOpacity>
              )}
              contentContainerStyle={styles.actionsRow}
            />
          )
        }
      </View>
    </ScrollView>

  )
};
const styles = StyleSheet.create({
  infoBox: {
    // width: '100%',
    borderRadius: xmCarUIFix(8),
    marginBottom: xmCarUIVSpace(54),
    justifyContent: 'center',
    alignSelf: 'center',
    paddingVertical: xmCarUIFix(20),
    paddingHorizontal: xmCarUIFix(40),
  },
  infoText: {
    fontSize: xmCarUIFont(24),
    lineHeight: xmCarUIFont(34),
  },
  content: {
    justifyContent:'center'
  },
  operatingButton: {
    position: 'relative',
    bottom: xmCarUIVSpace(0),
    paddingVertical: xmCarUIFix(40),
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  actionsRow: {
    height: xmCarUIFix(100),
    alignItems: 'center',
    paddingHorizontal: xmCarUIFix(20),
  },
  actionBtn: {
    borderRadius: 12,
    shadowColor: '#3146AC',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 3, // Android阴影
    paddingVertical: xmCarUIVSpace(16),
    paddingHorizontal: xmCarUIVSpace(32),
    marginRight: xmCarUIVSpace(32),
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom:20
  },
  actionText: {
    fontSize: xmCarUIFont(28),
    fontWeight: '500',
    marginRight: xmCarUIVSpace(16),
  },
  icon: {
    width: xmCarUIFix(22.22),
    height: xmCarUIFix(22.22),
  }

})

export default ContentComponent; 