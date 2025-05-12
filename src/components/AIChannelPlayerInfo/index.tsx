import React, { useEffect, useRef, memo } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, NativeModules } from 'react-native';
import { xmCarUIShortSpace, xmCarUIEle } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import AiPartTitleHeader from '../AIPartTitleHeader';
import PlayControls from '../AIChannelPlayControls';
import ic_aichannel_palyer_list from '../../appImages/ic_aichannel_palyer_list';
import { AI_CHANNEL_STATUS, useWebSocket } from '../../context/webSocketService';
import ChannelListDialogManager from '../../screens/Dialog/AIChannelPartListDialog/ChannelListDialogManager';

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
        <GlobalText style={styles.loadingText}>加载中...</GlobalText>
      </View>
    );
  }

  return <>{children}</>;
});

// 抽离UI展示逻辑到单独的组件
const AIChannelPlayerInfoContent: React.FC<AIChannelPlayerInfoProps> = memo(({ isLandscape }) => {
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
      <View style={styles.playControlsContainer}>
        <TouchableOpacity 
          onPress={handlePartListPress}
          activeOpacity={0.7}>
          <Image 
            source={ic_aichannel_palyer_list} 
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
    marginBottom: xmCarUIShortSpace(200),
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerListIcon: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
    alignSelf: 'center',
    alignItems: 'center',
    marginLeft: xmCarUIEle(120),
    backgroundColor: 'red',
  },
  playControlsWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
});

export default memo(AIChannelPlayerInfo); 