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
import { PlayerStatus } from '../../types/context';
import { PlaybackState } from '../../context/playStatusContext';
import { isPlaying } from 'react-native-track-player';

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
      {/* 时间原因，需求暂时开发不了 */}
      {/* <DocLyricPlayer 
              style={styles.docFullscreenLyricsContainer}
              textColors={{
                active: '#00AAFF',      // 红色作为当前行颜色
                played: '#000000',      // 绿色作为已播放颜色
                unplayed: '#00AAFF',  // 半透明蓝色作为未播放颜色
                ktvActive: '#000000',   // 红色作为KTV激活颜色
                ktvInactive: '#00AAFF' // 半透明黑色作为KTV未激活颜色
              }}
              isAppend={true}
              lyricsData={[]}
              docfullscreen={false}
              onDocFullscreenToggle={() => {}}
            /> */}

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