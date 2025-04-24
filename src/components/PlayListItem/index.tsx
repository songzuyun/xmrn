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
  };
}

// 使用 React.memo 包裹组件以优化性能
const PlayListItem: React.FC<PlayListItemProps> = React.memo(({ item }) => {
  const theme = useContext(ThemeContext);
  const { mediaId: currentMediaId } = useContext(PlayStatusContext);
  
  const isCurrentPlaying = item.mediaId === currentMediaId;
  const textColor = isCurrentPlaying ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)';
  
  console.log('【播放列表】Item MediaId对比:', {
    itemMediaId: item.mediaId,
    currentMediaId,
    isCurrentPlaying,
    itemTitle: item.title
  });

  const handlePress = () => {
    NativeModules.RNAudioPlayer.playWithMediaId(item.mediaId);
  };
  
  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={1}>
      <View style={styles.container}>
        <View style={styles.orderNumber}>
          {isCurrentPlaying ? (
            <Image source={player_list_current_icon} style={styles.currentIcon} />
          ) : (
            <GlobalText style={[styles.orderNumberText, { color: textColor }]}>
              {(parseInt(item.orderNum) + 1).toString()}
            </GlobalText>
          )}
        </View>
        <View style={styles.contentContainer}>
          <GlobalText 
            style={[styles.title, { color: textColor }]} 
            numberOfLines={1}
          >
            {item.title}
          </GlobalText>
          <GlobalText 
            style={[styles.duration, { color: textColor }]}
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
    height: xmCarUIShortSpace(120),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  orderNumber: {
    width: xmCarUIEle(64),
    height: xmCarUIEle(64),
    marginLeft: xmCarUIEle(32),
    justifyContent: 'center',
    alignItems: 'center',
  },
  orderNumberText: {
    fontSize: xmCarUIShortFont(28),
    fontWeight: '500',
    lineHeight: xmCarUIShortFont(30),
  },
  currentIcon: {
    width: xmCarUIShortFont(32),
    height: xmCarUIShortFont(32),
  },
  contentContainer: {
    flex: 1,
    marginLeft: xmCarUIEle(16),
    marginRight: xmCarUIEle(32),
    justifyContent: 'center',
  },
  title: {
    fontSize: xmCarUIShortFont(28),
    fontWeight: '500',
    marginBottom: xmCarUIShortSpace(8),
  },
  duration: {
    fontSize: xmCarUIShortFont(24),
  },
});

export default PlayListItem; 