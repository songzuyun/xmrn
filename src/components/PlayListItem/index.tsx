import React, { useContext } from 'react';
import { StyleSheet, View, Image, TouchableOpacity, NativeModules } from 'react-native';
import { xmCarUIEle, xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { ThemeContext } from '../../context/themeContext';
import PlayStatusContext from '../../context/playStatusContext';
import player_list_current_icon from '../../appImages/player_list_current_icon';

interface PlayListItemProps {
  item: {
    orderNum: string;
    title: string;
    duration: string;
    mediaId: string;
    track_id?: string;
  };
  currentMediaId: string;
  currentTrackId: string | null;
}

// 辅助函数，用于从 mediaId 字符串提取 track_id
const getTrackId = (mediaId: string | undefined): string | null => {
  if (!mediaId) return null;
  const match = mediaId.match(/track_id=(\d+)/);
  return match ? match[1] : null;
};

// 使用 React.memo 包裹组件以优化性能
const PlayListItem: React.FC<PlayListItemProps> = React.memo(({ item, currentMediaId, currentTrackId }) => {
  const theme = useContext(ThemeContext);
  
  const itemTrackId = getTrackId(item.mediaId);
  const isCurrentPlaying = itemTrackId === currentTrackId;
  const textColor = isCurrentPlaying ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)';
  
  console.log('【播放列表】Item MediaId对比:', {
    itemMediaId: item.mediaId,
    itemTrackId,
    currentMediaId,
    currentTrackId,
    isCurrentPlaying,
    itemTitle: item.title
  });

  const handlePress = () => {
    // 如果点击的是当前正在播放的项，则不处理
    if (isCurrentPlaying) {
      return;
    }
    NativeModules.RNAudioPlayer.playWithMediaId(item.mediaId);
  };
  
  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={1}>
      <View style={[styles.container, { height: xmCarUIShortSpace(120) }]}>
        <View style={[styles.orderNumber, { 
          width: xmCarUIEle(96), 
          height: xmCarUIEle(64), 
          marginLeft: xmCarUIEle(16) 
        }]}>
          {isCurrentPlaying ? (
            <Image source={player_list_current_icon} style={{ 
              width: xmCarUIShortFont(32), 
              height: xmCarUIShortFont(32) 
            }} />
          ) : (
            <GlobalText 
              style={[styles.orderNumberText, { 
                color: textColor,
                fontSize: xmCarUIShortFont(28),
                lineHeight: xmCarUIShortFont(30),
              }]}
              numberOfLines={1}
            >
              {(parseInt(item.orderNum) + 1).toString()}
            </GlobalText>
          )}
        </View>
        <View style={[styles.contentContainer, { 
          // marginLeft: xmCarUIEle(16), 
          marginRight: xmCarUIEle(32) 
        }]}>
          <GlobalText 
            style={[styles.title, { 
              color: textColor,
              fontSize: xmCarUIShortFont(28),
              marginBottom: xmCarUIShortSpace(8)
            }]} 
            numberOfLines={1}
          >
            {item.title}
          </GlobalText>
          <GlobalText 
            style={[styles.duration, { 
              color: textColor,
              fontSize: xmCarUIShortFont(24)
            }]}
          >
            {item.duration}
          </GlobalText>
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  orderNumber: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  orderNumberText: {
    fontWeight: '500',
    fontFamily: 'xmly_number',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontWeight: '500',
  },
  duration: {
    fontFamily: 'xmly_number',
  },
});

export default PlayListItem; 