import React, { useRef, useMemo, useState, useCallback, useEffect, memo, useContext } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent,
  NativeModules,
} from 'react-native';
import { xmCarUIHSpace, xmCarUIShortSpace } from '../../utils/bigScreen';
import useAIChannel, { AIChannelItem } from '../../models/AIChannel';
import ChannelItem from '../AIChannelBannerItem';
import requestAIChannelUnsubscribe from '../../services/requestAIChannelUnsubscribe';
import requestAIChannelSubscribe from '../../services/requestAIChannelSubscribe';
import { PLAYER_SOURCE, useWebSocket, useCreateRadioID, useCurrentRadioType, useCurrentRadioID } from '../../context/webSocketService';
import useRNImage from '../../hooks/useRNImage';
import { ThemeContext } from '../../context/themeContext';
import PlayStatusContext from '../../context/playStatusContext';

interface BannerProps {
  screenWidth: number;
  source: string;
  sourceRadioId?: string;
  radioType?: string;
}

const ITEM_SPACING = xmCarUIHSpace(0);
const ITEM_COUNT = 3;

const Banner: React.FC<BannerProps> = ({ screenWidth, source, sourceRadioId, radioType }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { myList, recommendList, fetchMyChannels, fetchRecommendChannels } = useAIChannel();
  const { handleLoadMore, loadEpisodeListInfo, updateCurrentRadioID } = useWebSocket();
  const createRadioID = useCreateRadioID();
  const theme = useContext(ThemeContext);
  const themeImages = useRNImage()
  const playStatus = useContext(PlayStatusContext)
  const [type, setType] = useState("")
  // const [radioId, setRadioId] = useState("")
  const currentRadioType = useCurrentRadioType()
  const currentRadioID = useCurrentRadioID()

  console.log("aichannel_banner1111", "banner 发生重绘")

  const channelData = useMemo((): AIChannelItem[] => {
    if (!type) {
      return []
    }
    if (type == 'subscribe') {
      console.log('myList:', myList);
      NativeModules.Log.d("airadio_player", "返回我的订阅。。。。");
      return myList || [];
    }
    console.log('recommendList:', recommendList);
    NativeModules.Log.d("airadio_player", "返回推荐列表。。。。");
    return recommendList || [];
  }, [type, myList, recommendList]);

  const { ITEM_WIDTH, PARTIAL_ITEM_WIDTH, HALF_ITEM_WIDTH } = useMemo(() => {
    const ITEM_WIDTH = (screenWidth - (ITEM_COUNT - 1) * ITEM_SPACING) / (ITEM_COUNT - 2 + 0.16);
    const HALF_ITEM_WIDTH = ITEM_WIDTH / 2;
    const PARTIAL_ITEM_WIDTH = ITEM_WIDTH * 0.08;
    return { ITEM_WIDTH, HALF_ITEM_WIDTH, PARTIAL_ITEM_WIDTH };
  }, [screenWidth]);

  useEffect(() => {
    NativeModules.Log.d("airadio_banner", "radioType1111:" + radioType + ", currentRadioType:" + currentRadioType)
    if (radioType == null) {
        if (currentRadioType == "my" || currentRadioType == "subscribe") {
            radioType = "subscribe"
        }else {
            radioType = "official"
        }
    }
    if (radioType === 'subscribe') {
      NativeModules.Log.d("airadio_banner", "Fetching my channels with force=true")
      fetchMyChannels(false);
      setType("subscribe")
      return
    }
    if (radioType === 'official') {
      NativeModules.Log.d("airadio_banner", "Fetching recommend channels with force=true")
      fetchRecommendChannels(false);
      setType("official")
      return
    }
  }, [source]);

  useEffect(() => {
    NativeModules.Log.d('airadio_create', "currentRadioId:" + sourceRadioId + " createRadioID:" + createRadioID + " madioinfo.raidioid:" + playStatus.mediaInfo?.radio_id)
    NativeModules.Log.d("airadio_create", "source： " + source )
    if (source == PLAYER_SOURCE.PLAYING) {
        // setRadioId(playStatus.mediaInfo?.radio_id ?? '')
        updateCurrentRadioID(playStatus.mediaInfo?.radio_id ?? '')
    }else {
        updateCurrentRadioID(sourceRadioId ?? '')
      if (sourceRadioId) {
          if (playStatus.mediaInfo?.radio_id == sourceRadioId) {
            NativeModules.Log.d("airadio_create", "当前播放的radio 播放页不做处理" )
            return
          } else if (sourceRadioId === createRadioID && source == PLAYER_SOURCE.CREATE_RADIO) {
            NativeModules.Log.d("airadio_create", "刚创建的radio 播放页不做处理" )
            return
          } else {
            NativeModules.Log.d('airadio_create', "设置isloading 为 true");
            loadEpisodeListInfo(sourceRadioId ?? '');
        }
      }
    }
  }, [source, sourceRadioId]);

  useEffect(() => {
    NativeModules.Log.d("aichannel_banner", "useEffect 一直在被执行，currentRadioId = " + currentRadioID + ", data.length = " + channelData.length)

    console.log('自动滚动 data.length = ' +  channelData.length)
    if (currentRadioID && channelData.length > 0) {
      channelData.forEach((item, index) => {
        console.log(`Banner item ${index}:`, item);
      });
      const targetIndex = channelData.findIndex(item => String(item.radio_id) === String(currentRadioID));
      console.log('自动滚动 targetIndex = ' + targetIndex)
      if (targetIndex >= 0) {
        const scrollToX = targetIndex * (ITEM_WIDTH + ITEM_SPACING);
        console.log('自动滚动 scrollToX = ' + scrollToX)
        requestAnimationFrame(() => {
          scrollViewRef.current?.scrollTo({
            x: scrollToX,
            animated: true,
          });
        });
        setCurrentIndex(targetIndex);
      }
    }
  }, [type, currentRadioID, ITEM_WIDTH, ITEM_SPACING, channelData]);

  const handleLoadEpisodeListInfo = (radioId: string) => {
    // setAIChannelInfoStatus(AI_CHANNEL_STATUS.LOADING);
    NativeModules.Log.d("airadio_create", "播放页正在处理的 radio_id:" + radioId)
    loadEpisodeListInfo(radioId);
  }

  const handleAddPress = async (item: AIChannelItem) => {
    console.log('Add pressed for item:', item);
    if (item.subscribe) {
      const response = await requestAIChannelUnsubscribe(item.radio_id)
      const result = typeof response === 'string' ? JSON.parse(response) : response;
      NativeModules.Log.d("aichannel_list", '当前取消关注状态码, status = ' + result.status);
      if (result.status === 200) {
        NativeModules.Log.d("aichannel_list", '取消关注成功，重新刷新电台列表');
        fetchMyChannels(true);
        fetchRecommendChannels(true);
      } else {
        NativeModules.Log.d("airadio_create", "Modal: 取消关注失败")
      }
    } else {
      const response = await requestAIChannelSubscribe(item.radio_id)
      const result = typeof response === 'string' ? JSON.parse(response) : response;
      NativeModules.Log.d("aichannel_list", '当前关注状态码, status = ' + result.status);
      if (result.status === 200) {
        NativeModules.Log.d("aichannel_list", '关注成功，重新刷新电台列表');
        fetchMyChannels(true);
        fetchRecommendChannels(true);
      } else {
        NativeModules.Log.d("airadio_create", "Modal: 关注失败")  
      }
    }
  };

  console.log('banner 数据发生变化，重新绘制', {
    screenWidth,
    currentRadioID,
    dataLength: channelData.length,
    currentIndex
  });

  const scrollViewRef = useRef<ScrollView>(null);

  const handleScrollEnd = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const itemFullWidth = ITEM_WIDTH + ITEM_SPACING;

    NativeModules.Log.d("airadio_banner", "handleScrollEnd 方法执行。。。。。")
    NativeModules.Log.d("airadio_banner", "channelData length: " + channelData.length)
    NativeModules.Log.d("airadio_banner", "offsetX: " + offsetX)
    NativeModules.Log.d("airadio_banner", "itemFullWidth: " + itemFullWidth)
    
    let currentStartIndex = Math.floor((offsetX - PARTIAL_ITEM_WIDTH - ITEM_SPACING) / itemFullWidth);
    if (currentStartIndex < 0) {
      currentStartIndex = 0;
    }
    
    const firstItemOffset = (offsetX - PARTIAL_ITEM_WIDTH - ITEM_SPACING) % itemFullWidth;
    const firstItemVisibleWidth = ITEM_WIDTH - firstItemOffset;
    
    let targetIndex = currentStartIndex;
    let scrollToX = 0;

    if (firstItemVisibleWidth < HALF_ITEM_WIDTH) {
      targetIndex = currentStartIndex + 1;
      scrollToX = targetIndex * itemFullWidth;
    } else {
      if (targetIndex !== 0) {
        scrollToX = targetIndex * itemFullWidth;
      }
    }

    NativeModules.Log.d("airadio_banner", "targetIndex: " + targetIndex)
    NativeModules.Log.d("airadio_banner", "currentStartIndex: " + currentStartIndex)
    NativeModules.Log.d("airadio_banner", "firstItemVisibleWidth: " + firstItemVisibleWidth)

    setCurrentIndex(targetIndex);
    NativeModules.Log.d("airadio_banner", "channelData[targetIndex]:" + JSON.stringify(channelData[targetIndex]))
    if (channelData[targetIndex]) {
      // setCurrentRadioId(channelData[targetIndex].radio_id);
      updateCurrentRadioID(channelData[targetIndex].radio_id)
      NativeModules.Log.d("airadio_banner", "targetIndex:" + targetIndex + " channelData[targetIndex].radio_id:" + channelData[targetIndex].radio_id)
      handleLoadEpisodeListInfo(channelData[targetIndex].radio_id);
    }

    requestAnimationFrame(() => {
      scrollViewRef.current?.scrollTo({
        x: scrollToX,
        animated: true,
      });
    });

    // Check if the last visible item's index exceeds half of the total data length
    if (targetIndex >= Math.floor(channelData.length / 2)) {
      handleLoadMore(type);
    }
  }, [ITEM_WIDTH, ITEM_SPACING, PARTIAL_ITEM_WIDTH, HALF_ITEM_WIDTH, channelData]);

  const renderBannerItem = useCallback((item: AIChannelItem, index: number) => {
    return (
      <View
        key={index}
        style={{ 
          width: ITEM_WIDTH,
          marginRight: index === channelData.length - 1 ? 0 : ITEM_SPACING 
        }}
      >
        <ChannelItem 
          item={item}
          onAddPress={() => handleAddPress(item)}
          backgroundImage={index === currentIndex ? themeImages.bg_aichannel_banner_item : undefined}
        />
      </View>
    );
  }, [ITEM_WIDTH, ITEM_SPACING, currentIndex]);

  if (!currentRadioID || channelData.length == 0) {
    return (
      <View style={{ height: xmCarUIShortSpace(336) }} />
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate={0.95}
        scrollEventThrottle={16}
        bounces={false}
        overScrollMode='never'
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingLeft: PARTIAL_ITEM_WIDTH + ITEM_SPACING,
            paddingRight: PARTIAL_ITEM_WIDTH + ITEM_SPACING,
          }
        ]}
        onMomentumScrollEnd={handleScrollEnd}
      >
        {channelData.map(renderBannerItem)}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  scrollContent: {
    alignItems: 'center',
  },
});

export default memo(Banner, (prevProps, nextProps) => {
  // Only re-render if data actually changes
  return prevProps.screenWidth == nextProps.screenWidth &&
         prevProps.source == nextProps.source
}); 