import React, { useEffect, useRef, memo } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, NativeModules } from 'react-native';
import { xmCarUIShortSpace, xmCarUIEle } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import AiPartTitleHeader from '../AIPartTitleHeader';
import PlayControls from '../AIChannelPlayControls';
import { AI_CHANNEL_STATUS, useWebSocket } from '../../context/webSocketService';
import ChannelListDialogManager from '../../screens/Dialog/AIChannelPartListDialog/ChannelListDialogManager';
import useRNImage from '../../hooks/useRNImage';
import DocLyricPlayer from '../DocLyricPlayer';
import LottieView from 'lottie-react-native';

interface AIChannelPlayerInfoProps {
  isLandscape: boolean;
}

// 抽离状态管理逻辑到单独的组件
const AIChannelStateManager: React.FC<{ children: React.ReactNode }> = memo(({ children }) => {
  const { aiChannelInfoStatus } = useWebSocket();

  if (aiChannelInfoStatus == AI_CHANNEL_STATUS.LOADING) {
    console.log('airadio_create', "AIChannelPlayerInfo 是否正在加载中。。。: " + aiChannelInfoStatus);
    return (
      <View style={styles.loadingContainer}>
        <LottieView
          source={require('../../assets/animations/aichannel_partlist.json')}
          autoPlay
          loop
          resizeMode="contain"
        />
      </View>
    );
  }

  return <>{children}</>;
});

// 抽离UI展示逻辑到单独的组件
const AIChannelPlayerInfoContent: React.FC<AIChannelPlayerInfoProps> = memo(({ isLandscape }) => {
  const themeImages = useRNImage()
  const handlePartListPress = () => {
     ChannelListDialogManager.show();
  };

  return (
    <View style={styles.playerInfoContainer}>
      <View style={styles.aiPartTitleHeader}>
        <AiPartTitleHeader
          image={{ uri: 'https://imagev2.xmcdn.com/storages/d51e-audiofreehighqps/F3/CA/GMCoOSAJlkd4AAHdiAKlEQDe.png' }}
          title="我是很长的声音标题声音标题"
          subtitle="来自专辑：天真不天真"
        />
      </View>
      <DocLyricPlayer 
              style={styles.docFullscreenLyricsContainer}
              lyricsData={[
                { start: 0, end: 3000, text: '这是第一句歌词', wordPieces: [{word: '这是', start: 0, end: 1000}, {word: '第一句', start: 1000, end: 2000}, {word: '歌词', start: 2000, end: 3000}] },
                { start: 3000, end: 6000, text: '这是第二句歌词', wordPieces: [{word: '这是', start: 0, end: 1000}, {word: '第二句', start: 1000, end: 2000}, {word: '歌词', start: 2000, end: 3000}] },
                { start: 6000, end: 9000, text: '这是第三句歌词', wordPieces: [{word: '这是', start: 0, end: 1000}, {word: '第三句', start: 1000, end: 2000}, {word: '歌词', start: 2000, end: 3000}] },
                { start: 9000, end: 12000, text: '这是第四句歌词', wordPieces: [{word: '这是', start: 0, end: 1000}, {word: '第四句', start: 1000, end: 2000}, {word: '歌词', start: 2000, end: 3000}] },
                { start: 12000, end: 15000, text: '这是第五句歌词', wordPieces: [{word: '这是', start: 0, end: 1000}, {word: '第五句', start: 1000, end: 2000}, {word: '歌词', start: 2000, end: 3000}] },
                { start: 15000, end: 18000, text: '这是第六句歌词', wordPieces: [{word: '这是', start: 0, end: 1000}, {word: '第六句', start: 1000, end: 2000}, {word: '歌词', start: 2000, end: 3000}] },
                { start: 18000, end: 21000, text: '这是第七句歌词', wordPieces: [{word: '这是', start: 0, end: 1000}, {word: '第七句', start: 1000, end: 2000}, {word: '歌词', start: 2000, end: 3000}] },
                { start: 21000, end: 24000, text: '这是第八句歌词', wordPieces: [{word: '这是', start: 0, end: 1000}, {word: '第八句', start: 1000, end: 2000}, {word: '歌词', start: 2000, end: 3000}] },
                { start: 24000, end: 27000, text: '这是第九句歌词', wordPieces: [{word: '这是', start: 0, end: 1000}, {word: '第九句', start: 1000, end: 2000}, {word: '歌词', start: 2000, end: 3000}] },
                { start: 27000, end: 30000, text: '这是第十句歌词', wordPieces: [{word: '这是', start: 0, end: 1000}, {word: '第十句', start: 1000, end: 2000}, {word: '歌词', start: 2000, end: 3000}] },
                { start: 30000, end: 33000, text: '这是第十一句歌词', wordPieces: [] },
                { start: 33000, end: 36000, text: '这是第十二句歌词', wordPieces: [] },
                { start: 36000, end: 39000, text: '这是第十三句歌词', wordPieces: [] },
                { start: 39000, end: 42000, text: '这是第十四句歌词', wordPieces: [] },
                { start: 42000, end: 45000, text: '这是第十五句歌词', wordPieces: [] },
              ]}
              docfullscreen={false}
              onDocFullscreenToggle={() => {}}
            />

      <View style={styles.playControlsContainer}>
        <TouchableOpacity 
          onPress={handlePartListPress}
          activeOpacity={0.7}>
          <Image 
            source={themeImages.ic_aichannel_player_list} 
            style={[styles.playerListIcon,  
            { display: isLandscape ? 'none' : 'flex'}]} />
        </TouchableOpacity>
        <View style={styles.playControlsWrapper}>
          <PlayControls />
        </View>
      </View>
    </View>
  );
});

// 主组件
const AIChannelPlayerInfo: React.FC<AIChannelPlayerInfoProps> = (props) => {
  return (
    <AIChannelStateManager>
      <AIChannelPlayerInfoContent {...props} />
    </AIChannelStateManager>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: xmCarUIShortSpace(35),
    color: '#2C2C3C',
  },
  playerInfoContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  aiPartTitleHeader: {
    // Add any specific styles if needed
  },
  playControlsContainer: {
    height: xmCarUIShortSpace(96),
    marginBottom: xmCarUIShortSpace(80),
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerListIcon: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
    alignSelf: 'center',
    alignItems: 'center',
    marginLeft: xmCarUIEle(120),
    zIndex: 10,
  },
  playControlsWrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    flexDirection: 'row',
  },
  docFullscreenLyricsContainer: {
    flex: 1,
    width: '100%',
    marginTop: xmCarUIEle(20),
    marginHorizontal: xmCarUIEle(156),
  }
});

export default memo(AIChannelPlayerInfo); 