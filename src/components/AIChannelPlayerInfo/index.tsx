import React, { memo, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { xmCarUIShortSpace, xmCarUIEle } from '../../utils/bigScreen';
import AiPartTitleHeader from '../AIPartTitleHeader';
import PlayControls from '../AIChannelPlayControls';
import { AI_CHANNEL_STATUS, useAiChannelInfoStatus } from '../../context/webSocketService';
import ChannelListDialogManager from '../../screens/Dialog/AIChannelPartListDialog/ChannelListDialogManager';
import useRNImage from '../../hooks/useRNImage';
import LottieView from 'lottie-react-native';
import AIDocLyricPlayer from '../AIDocLyricPlayer';

interface AIChannelPlayerInfoProps {
  isLandscape: boolean;
}

// 抽离状态管理逻辑到单独的组件
const AIChannelStateManager: React.FC<{ children: React.ReactNode }> = memo(({ children }) => {
  const aiChannelInfoStatus = useAiChannelInfoStatus();

  if (aiChannelInfoStatus == AI_CHANNEL_STATUS.LOADING) {
    console.log('airadio_create', "AIChannelPlayerInfo 是否正在加载中。。。: " + aiChannelInfoStatus);
    return (
      <View style={styles.loadingContainer}>
        <LottieView
          source={require('../../assets/animations/aichannel_partlist.json')}
          autoPlay
          loop
          style={styles.loadingAnimation}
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
        <AiPartTitleHeader/>
      </View>
      <AIDocLyricPlayer />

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
  loadingAnimation: {
    width: xmCarUIShortSpace(120),
    height: xmCarUIShortSpace(120),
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
  }
});

export default memo(AIChannelPlayerInfo); 