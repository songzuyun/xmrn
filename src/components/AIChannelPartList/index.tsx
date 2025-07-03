import React, { memo, useEffect, useContext, useMemo } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { xmCarUIShortSpace } from '../../utils/bigScreen';
import { AI_CHANNEL_STATUS, useAiChannelInfoStatus, useCurrentRadioID } from '../../context/webSocketService';
import PlayListContext from '../../context/PlayListContext';
import LottieView from 'lottie-react-native';
import AIChannelPartItem from './AIChannelPartItem';

/**
 * A numbered list component that displays AI channel parts with selection support
 */
const AIChannelPartList: React.FC = () => {
  const aiChannelInfoStatus = useAiChannelInfoStatus();
  const playListContext = useContext(PlayListContext);
  const currentRadioID = useCurrentRadioID()

  const playList = useMemo(() => {
    return playListContext.playList || null;
  }, [playListContext.playList]);

  console.log("ai_part_list", "列表 开始渲染, currentRadioID: " + currentRadioID + ", playList: " + JSON.stringify(playList))

  const getAiRadioId = (mediaId: string): string | null => {
    try {
      // Split the mediaId string by '?' and get the query parameters
      const queryString = mediaId.split('?')[1];
      if (!queryString) return null;

      // Find the ai_radio_id parameter using regex
      const match = queryString.match(/ai_radio_id=([^&]+)/);
      return match ? match[1] : null;

    } catch (e) {
      console.error('Failed to get ai_radio_id:', e);
      return null;
    }
  };
  

  if (playList == null || playList.length == 0 
    || aiChannelInfoStatus == AI_CHANNEL_STATUS.LOADING || getAiRadioId(playList[0].mediaId) == null 
    || getAiRadioId(playList[0].mediaId) != currentRadioID) {
    console.log('ai_part_list', "AIChannelPlayerInfo 是否正在加载中。。。: " + aiChannelInfoStatus + ", ai_radio_id: " + getAiRadioId(playList?.[0]?.mediaId ?? ""));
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

  return (
    <View style={[styles.container]}>
      <FlatList
        data={playList}
        renderItem={({ item, index }) => (
          <AIChannelPartItem item={item} index={index} />
        )}
        keyExtractor={item => item.mediaId}
        style={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
  listContainer: {
    flex: 1,
  },
});

export default memo(AIChannelPartList); 