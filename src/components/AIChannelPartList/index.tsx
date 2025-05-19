import React, { memo, useEffect, useContext } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { xmCarUIShortSpace } from '../../utils/bigScreen';
import { AI_CHANNEL_STATUS, useAiChannelInfoStatus } from '../../context/webSocketService';
import PlayListContext from '../../context/PlayListContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import LottieView from 'lottie-react-native';
import AIChannelPartItem from './AIChannelPartItem';

/**
 * A numbered list component that displays AI channel parts with selection support
 */
const AIChannelPartList: React.FC = () => {
  const aiChannelInfoStatus = useAiChannelInfoStatus();
  const { playList } = useContext(PlayListContext);

  console.log("ai_part_list", "列表 开始渲染")

  useEffect(() => {
    console.log("ai_part_list", "playList 变化了几次。。。。。。。")
  }, [playList])

  useEffect(() => {
    console.log("ai_part_list", "aiChannelInfoStatus 变化了几次。。。。。。。")
  }, [aiChannelInfoStatus])

  if (aiChannelInfoStatus == AI_CHANNEL_STATUS.LOADING) {
    console.log('ai_part_list', "AIChannelPlayerInfo 是否正在加载中。。。: " + aiChannelInfoStatus);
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

  // console.log("ai_part_list", "playList: " + JSON.stringify(playList));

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
  loadingText: {
    fontSize: xmCarUIShortSpace(35),
    color: '#2C2C3C',
  },
  listContainer: {
    flex: 1,
  },
});

export default memo(AIChannelPartList); 