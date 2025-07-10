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
import useApp from '../../hooks/useApp';
import aiChannelEventReport from '../../aiChannelEventReport';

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
  const currentRadioType = useCurrentRadioType()
  const currentRadioID = useCurrentRadioID()
  const { userInfo } = useApp()
  const firstChannelName = useRef("")

  // 使用 useRef 来存储最新的 userInfo
  const userInfoRef = useRef(userInfo);
  
  // 当 userInfo 更新时，同步更新 ref
  useEffect(() => {
    userInfoRef.current = userInfo;
    console.log("🔄 userInfo changed:", userInfo)
  }, [userInfo])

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

    if (currentRadioID == "") {
      return
    }
    const channelId = currentRadioID
    const channelName = channelData.find(item => item.radio_id == channelId)?.title
    firstChannelName.current = channelName || ""
    if (firstChannelName.current == "") {
      return
    }
    const fromNew = source == PLAYER_SOURCE.CREATE_RADIO 
      ? "创建" 
      : source == PLAYER_SOURCE.AI_CHANNEL_LIST 
        ? "列表" 
        : "首页"
    const currPage = "AI电台-播放页"

    NativeModules.Log.d("airadio_banner", "埋点上报， channelId = " + channelId + ", channelName = " + channelName + ", fromNew = " + fromNew + ", currPage = " + currPage)
    
    aiChannelEventReport.AiPlayerPageView({ channelId, channelName: channelName || "", fromNew, currPage })

  }, [type]);

  useEffect(() => {
    NativeModules.Log.d("aichannel_banner", "useEffect 一直在被执行，currentRadioId = " + currentRadioID + ", data.length = " + channelData.length)

    console.log('自动滚动 data.length = ' +  channelData.length)
    if (currentRadioID && channelData.length > 0) {
      channelData.forEach((item, index) => {
        console.log(`Banner item ${index}:`, item);
      });
      const targetIndex = channelData.findIndex(item => String(item.radio_id) === String(currentRadioID));
      NativeModules.Log.d("airadio_banner_kkk", "自动滚动 targetIndex = " + targetIndex)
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
    NativeModules.Log.d("airadio_create", "播放页正在处理的 radio_id:" + radioId)
    loadEpisodeListInfo(radioId);
  }

  const handleAddPress = useCallback(async (item: AIChannelItem) => {
    // 使用 ref 中存储的最新值
    const currentUserInfo = userInfoRef.current;
    
    if (!currentUserInfo.detailInfo?.isLogin) {
      const link = 'tingcar://open?msg_type=login'
      NativeModules.Page.start(link)
      return 
    }
    aiChannelEventReport.channelFollow({ channelId: item.radio_id, channelName: item.title || "", isSubscribe: !item.subscribe, currPage: "AI电台-播放页", xmRequestId: "" })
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
  }, [fetchMyChannels, fetchRecommendChannels]);

  const scrollViewRef = useRef<ScrollView>(null);

  const handleScrollEnd = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const startTime = performance.now();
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
    NativeModules.Log.d("airadio_banner", "beforecurrentStartIndex: " + currentStartIndex)
    
    const firstItemOffset = (offsetX - PARTIAL_ITEM_WIDTH - ITEM_SPACING) % itemFullWidth;
    const firstItemVisibleWidth = ITEM_WIDTH - firstItemOffset;
    
    // Determine scroll direction by comparing with previous offset
    const isScrollingForward = offsetX > (currentIndex * itemFullWidth);
    
    let targetIndex = currentStartIndex;
    let scrollToX = 0;

    // Forward scroll threshold (3/4 of ITEM_WIDTH)
    const forwardThreshold = ITEM_WIDTH * (3/4);
    // Backward scroll threshold (1/3 of ITEM_WIDTH)
    const backwardThreshold = ITEM_WIDTH * (1/3);


    if (isScrollingForward) {
      NativeModules.Log.d("airadio_banner_direction", "forward: " + firstItemVisibleWidth + " < " + forwardThreshold)
      if (firstItemVisibleWidth < forwardThreshold) {
        targetIndex = currentStartIndex + 1;
        scrollToX = targetIndex * itemFullWidth;
      } else {
        scrollToX = currentStartIndex * itemFullWidth;
        targetIndex = currentStartIndex;

        requestAnimationFrame(() => {
          scrollViewRef.current?.scrollTo({
            x: scrollToX,
            animated: true,
          });
        });

      }
    }else {
      NativeModules.Log.d("airadio_banner_direction", "backward: " + firstItemVisibleWidth + " > " + backwardThreshold)
      if (firstItemVisibleWidth > backwardThreshold) {
        targetIndex = currentStartIndex;
        scrollToX = targetIndex * itemFullWidth;
      } else {
        targetIndex = currentStartIndex + 1;
        scrollToX = targetIndex * itemFullWidth;

        requestAnimationFrame(() => {
          scrollViewRef.current?.scrollTo({
            x: scrollToX,
            animated: true,
          });
        });

       
      }
    }

    NativeModules.Log.d("airadio_banner", "targetIndex: " + targetIndex)
    NativeModules.Log.d("airadio_banner", "currentStartIndex: " + currentStartIndex)
    NativeModules.Log.d("airadio_banner", "firstItemVisibleWidth: " + firstItemVisibleWidth)

    setCurrentIndex(targetIndex);
    NativeModules.Log.d("airadio_banner", "channelData[targetIndex]:" + JSON.stringify(channelData[targetIndex]))
    if (channelData[targetIndex]) {
      updateCurrentRadioID(channelData[targetIndex].radio_id)
      NativeModules.Log.d("airadio_banner", "targetIndex:" + targetIndex + " channelData[targetIndex].radio_id:" + channelData[targetIndex].radio_id + " playStatus.mediaInfo?.radio_id:" + playStatus.mediaInfo?.radio_id)
      if (playStatus.mediaInfo?.radio_id != channelData[targetIndex].radio_id) {
          aiChannelEventReport.channelBannerScroll({ changeChannelType: type, changeChannelName: channelData[targetIndex].title || "", changeChannelId: channelData[targetIndex].radio_id, currPage: "AI电台-播放页" })
          handleLoadEpisodeListInfo(channelData[targetIndex].radio_id);
      }
    }


    // Check if the last visible item's index exceeds half of the total data length
    if (targetIndex >= Math.floor(channelData.length / 2)) {
      handleLoadMore(type);
    }

    const endTime = performance.now();
    const duration = endTime - startTime;
    NativeModules.Log.d("airadio_banner_kkk", "handleScrollEnd 方法执行时间: " + duration + "ms")

  }, [ITEM_WIDTH, ITEM_SPACING, PARTIAL_ITEM_WIDTH, channelData, currentIndex, playStatus.mediaInfo?.radio_id]);

  const bannerItems = useMemo(() => {
    NativeModules.Log.d("airadio_banner_kkk", "bannerItems 开始绘制界面。。。。")
    return channelData.map((item, index) => (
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
    ));
  }, [channelData, ITEM_WIDTH, ITEM_SPACING, currentIndex, handleAddPress, themeImages.bg_aichannel_banner_item]);

  const memoizedBannerView = useMemo(() => {
    if (!currentRadioID || channelData.length == 0) {
      return (
        <View style={{ height: xmCarUIShortSpace(336) }} />
      );
    }
    NativeModules.Log.d("airadio_banner_kkk", "开始绘制界面。。。。")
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
          {bannerItems}
        </ScrollView>
      </View>
    );
  }, [channelData, bannerItems, handleScrollEnd, PARTIAL_ITEM_WIDTH, ITEM_SPACING, scrollViewRef]);

  return memoizedBannerView;
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  scrollContent: {
    alignItems: 'center',
  },
});

export default Banner;