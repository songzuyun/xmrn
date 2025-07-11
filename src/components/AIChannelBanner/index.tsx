import React, {
  useRef,
  useMemo,
  useState,
  useCallback,
  useEffect,
  memo,
  useContext,
} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { xmCarUIHSpace, xmCarUIShortSpace } from '../../utils/bigScreen';
import useAIChannel, { AIChannelItem } from '../../models/AIChannel';
import ChannelItem from '../AIChannelBannerItem';
import requestAIChannelUnsubscribe from '../../services/requestAIChannelUnsubscribe';
import requestAIChannelSubscribe from '../../services/requestAIChannelSubscribe';
import {
  PLAYER_SOURCE,
  useWebSocket,
  useCreateRadioID,
  useCurrentRadioType,
  useCurrentRadioID,
} from '../../context/webSocketService';
import useRNImage from '../../hooks/useRNImage';
import PlayStatusContext from '../../context/playStatusContext';
import useApp from '../../hooks/useApp';
import NativeLog from '../../specs/NativeLog';
import NativePage from '../../specs/NativePage';
import aiChannelEventReport from '../../aiChannelEventReport';

interface BannerProps {
  screenWidth: number;
  source: string;
  sourceRadioId?: string;
  radioType?: string;
}

const ITEM_SPACING = xmCarUIHSpace(0);
const ITEM_COUNT = 3;

const Banner: React.FC<BannerProps> = ({
  screenWidth,
  source,
  sourceRadioId,
  radioType,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { myList, recommendList, fetchMyChannels, fetchRecommendChannels } =
    useAIChannel();
  const { handleLoadMore, loadEpisodeListInfo, updateCurrentRadioID } =
    useWebSocket();
  const createRadioID = useCreateRadioID();
  const themeImages = useRNImage()
  const playStatus = useContext(PlayStatusContext)
  const [type, setType] = useState("")
  const currentRadioType = useCurrentRadioType()
  const currentRadioID = useCurrentRadioID()
  const { userInfo } = useApp()
  const firstChannelName = useRef("")

  // 使用 useRef 来存储最新的 userInfo
  const userInfoRef = useRef(userInfo);
  
  useEffect(() => {
    userInfoRef.current = userInfo;
    NativeLog.d('airadio_banner', 'userInfo changed');
  }, [userInfo]);

  const channelData = useMemo((): AIChannelItem[] => {
    NativeLog.d('airadio_banner', 'enter getChannelData');
    if (type === '') {
      return [];
    }
    if (type === 'subscribe') {
      NativeLog.d('airadio_banner', 'return my myList when retrieving channelData');
      return myList || [];
    }
    if (type === 'official') {
      NativeLog.d('airadio_banner', 'return recommendList when retrieving channelData');
      return recommendList || [];
    }
    NativeLog.d('airadio_banner', 'radioType is null when retrieving channelData');
    return [];
  }, [type, myList, recommendList]);

  const { ITEM_WIDTH, PARTIAL_ITEM_WIDTH } = useMemo(() => {
    const ITEM_WIDTH =
      (screenWidth - (ITEM_COUNT - 1) * ITEM_SPACING) /
      (ITEM_COUNT - 2 + 0.08 * 2);
    const PARTIAL_ITEM_WIDTH = ITEM_WIDTH * 0.08;
    return { ITEM_WIDTH, PARTIAL_ITEM_WIDTH };
  }, [screenWidth]);
 
  useEffect(() => {
    NativeLog.d(
      'airadio_banner',
      'radioType:' + radioType + ', currentRadioType:' + currentRadioType,
    );
    if (radioType == null) {
      if (currentRadioType === 'my' || currentRadioType === 'subscribe') {
        radioType = 'subscribe';
      } else {
        radioType = 'official';
      }
    }
    if (radioType === 'subscribe') {
      NativeLog.d('airadio_banner', 'Fetching my channels with force=false');
      fetchMyChannels(false);
      setType('subscribe');
      return;
    }
    if (radioType === 'official') {
      NativeLog.d('airadio_banner', 'Fetching recommend channels with force=false');
      fetchRecommendChannels(false);
      setType('official');
      return;
    }
    NativeLog.d(
      'airadio_banner',
      'The radioType value doesn\'t match, so cannot fetch the channels.',
    );
  }, []);

  useEffect(() => {
    NativeLog.d(
      'airadio_banner',
      'play airadio in useEffect, currentRadioId:' +
        sourceRadioId +
        ' createRadioID:' +
        createRadioID +
        ' madioinfo.raidioid:' +
        playStatus.mediaInfo?.radio_id,
    );
    NativeLog.d('airadio_banner', 'source: ' + source);
    if (source === PLAYER_SOURCE.PLAYING) {
      NativeLog.d('airadio_banner', 'source type is PLAYING');
      updateCurrentRadioID(playStatus.mediaInfo?.radio_id ?? '');
    } else {
      updateCurrentRadioID(sourceRadioId ?? '');
      if (sourceRadioId) {
        if (playStatus.mediaInfo?.radio_id === sourceRadioId) {
          NativeLog.d(
            'airadio_banner',
            'The raido is currently playing, not doing anything else',
          );
          return;
        } else if (sourceRadioId === createRadioID && source === 'create_radio') {
          NativeLog.d(
            'airadio_banner',
            'The radio has just been created and isn\'t doing anything else.',
          );
          return;
        } else {
          NativeLog.d(
            'airadio_banner',
            'The radio doesn\'t have a data source, so we need to fetch the data.',
          );
          handleLoadEpisodeListInfo(sourceRadioId);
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

    NativeLog.d("airadio_banner", "埋点上报， channelId = " + channelId + ", channelName = " + channelName + ", fromNew = " + fromNew + ", currPage = " + currPage)
    
    aiChannelEventReport.AiPlayerPageView({ channelId, channelName: channelName || "", fromNew, currPage })

  }, [type]);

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

    NativeLog.d("airadio_banner", "埋点上报， channelId = " + channelId + ", channelName = " + channelName + ", fromNew = " + fromNew + ", currPage = " + currPage)
    
    aiChannelEventReport.AiPlayerPageView({ channelId, channelName: channelName || "", fromNew, currPage })

  }, [type]);

  useEffect(() => {
    NativeLog.d('aichannel_banner', 'The banner begins to scroll.');
    if (currentRadioID && channelData.length > 0) {
      const targetIndex = channelData.findIndex(
        (item) => String(item.radio_id) === String(currentRadioID),
      );
      NativeLog.d('aichannel_banner', 'the targetIndex is ' + targetIndex);
      if (targetIndex >= 0) {
        const scrollToX = targetIndex * (ITEM_WIDTH + ITEM_SPACING);
        NativeLog.d('aichannel_banner', 'The scroll distance: ' + scrollToX);
        requestAnimationFrame(() => {
          scrollViewRef.current?.scrollTo({
            x: scrollToX,
            animated: true,
          });
        });
        setCurrentIndex(targetIndex);
      }
    }
  }, [type, ITEM_WIDTH, ITEM_SPACING]);

  const handleLoadEpisodeListInfo = (radioId: string): void => {
    NativeLog.d(
      'aichannel_banner',
      'Begin fetching the data source for the radio whose ID is ' + radioId,
    );
    loadEpisodeListInfo(radioId);
  };

  const handleAddPress = useCallback(
    async (item: AIChannelItem): Promise<void> => {
      // 使用 ref 中存储的最新值
      const currentUserInfo = userInfoRef.current;

      if (!currentUserInfo.detailInfo?.isLogin) {
        const link = 'tingcar://open?msg_type=login';
        NativePage.start(link);
        return;
      }
    aiChannelEventReport.channelFollow({ channelId: item.radio_id, channelName: item.title || "", isSubscribe: !item.subscribe, currPage: "AI电台-播放页", xmRequestId: "" })
      if (item.subscribe) {
        const response = await requestAIChannelUnsubscribe(item.radio_id);
        const result =
          typeof response === 'string' ? JSON.parse(response) : response;
        NativeLog.d(
          'aichannel_banner',
          'The current status code for un-following is' + result.status,
        );
        if (result.status === 200) {
          NativeLog.d('aichannel_banner', 'unfollow succeed, refresh the radio list');
          fetchMyChannels(true);
          fetchRecommendChannels(true);
        } else {
          NativeLog.d('aichannel_banner', 'Unfollowing failed');
        }
      } else {
        const response = await requestAIChannelSubscribe(item.radio_id);
        const result =
          typeof response === 'string' ? JSON.parse(response) : response;
        NativeLog.d(
          'aichannel_banner',
          'The current status code for following is ' + result.status,
        );
        if (result.status === 200) {
          NativeLog.d('aichannel_list', 'follow succeed, refresh the radio list');
          fetchMyChannels(true);
          fetchRecommendChannels(true);
        } else {
          NativeLog.d('airadio_create', 'following succeed');
        }
      }
    },
    [fetchMyChannels, fetchRecommendChannels],
  );

  const scrollViewRef = useRef<ScrollView>(null);

  const handleScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>): void => {
      const startTime = performance.now();
      const offsetX = event.nativeEvent.contentOffset.x;
      const itemFullWidth = ITEM_WIDTH + ITEM_SPACING;

      NativeLog.d('aichannel_banner', 'enter handleScrollEnd');

      let currentStartIndex = Math.floor(
        (offsetX - PARTIAL_ITEM_WIDTH - ITEM_SPACING) / itemFullWidth,
      );
      if (currentStartIndex < 0) {
        currentStartIndex = 0;
      }
      NativeLog.d('airadio_banner', 'beforecurrentStartIndex: ' + currentStartIndex);

      const firstItemOffset =
        (offsetX - PARTIAL_ITEM_WIDTH - ITEM_SPACING) % itemFullWidth;
      const firstItemVisibleWidth = itemFullWidth - firstItemOffset;

      // Determine scroll direction by comparing with previous offset
      const isScrollingForward = offsetX > currentIndex * itemFullWidth;

      let targetIndex = currentStartIndex;
      let scrollToX = 0;

      NativeLog.d('airadio_banner', 'banner itemwidth = ' + ITEM_WIDTH);

      const forwardThreshold = ITEM_WIDTH;
      const backwardThreshold = PARTIAL_ITEM_WIDTH * 2;

      if (isScrollingForward) {
        NativeLog.d(
          'airadio_banner',
          'forward, firstItemVisibleWidth = ' +
            firstItemVisibleWidth +
            ', forwardThreshold = ' +
            forwardThreshold,
        );
        if (firstItemVisibleWidth < forwardThreshold) {
          targetIndex = currentStartIndex + 1;
          scrollToX = targetIndex * itemFullWidth;
        } else {
          targetIndex = currentStartIndex;
          scrollToX = targetIndex * itemFullWidth;
        }
      } else {
        NativeLog.d(
          'airadio_banner',
          'backward, firstItemVisibleWidth = ' +
            firstItemVisibleWidth +
            ', backwardThreshold = ' +
            backwardThreshold,
        );
        if (firstItemVisibleWidth > backwardThreshold) {
          targetIndex = currentStartIndex;
          scrollToX = targetIndex * itemFullWidth;
        } else {
          targetIndex = currentStartIndex + 1;
          scrollToX = targetIndex * itemFullWidth;
        }
      }

      requestAnimationFrame(() => {
        scrollViewRef.current?.scrollTo({
          x: scrollToX,
          animated: true,
        });
      });

      setCurrentIndex(targetIndex);
      NativeLog.d(
        'airadio_banner',
        'channelData[targetIndex]:' + JSON.stringify(channelData[targetIndex]),
      );
      if (channelData[targetIndex]) {
        updateCurrentRadioID(channelData[targetIndex].radio_id);
        NativeLog.d(
          'airadio_banner',
          'targetIndex:' +
            targetIndex +
            ' channelData[targetIndex].radio_id:' +
            channelData[targetIndex].radio_id +
            ' playStatus.mediaInfo?.radio_id:' +
            playStatus.mediaInfo?.radio_id,
        );
        if (playStatus.mediaInfo?.radio_id !== channelData[targetIndex].radio_id) {
          aiChannelEventReport.channelBannerScroll({ changeChannelType: type, changeChannelName: channelData[targetIndex].title || "", changeChannelId: channelData[targetIndex].radio_id, currPage: "AI电台-播放页" })
          NativeLog.d('airadio_banner', 'Scroll the banner and trigger loading data.');
          handleLoadEpisodeListInfo(channelData[targetIndex].radio_id);
        }
      }

      // Check if the last visible item's index exceeds half of the total data length
      if (targetIndex >= Math.floor(channelData.length / 2)) {
        handleLoadMore(type);
      }

      const endTime = performance.now();
      const duration = endTime - startTime;
      NativeLog.d(
        'airadio_banner',
        'The handleScrollEnd method\'s duration is: ' + duration + 'ms',
      );
    },
    [
      ITEM_WIDTH,
      ITEM_SPACING,
      PARTIAL_ITEM_WIDTH,
      channelData,
      currentIndex,
      playStatus.mediaInfo?.radio_id,
    ],
  );

  const bannerItems = useMemo(() => {
    NativeLog.d('airadio_banner', 'bannerItems begin rendering.');
    return channelData.map((item, index) => (
      <View
        key={index}
        style={{
          width: ITEM_WIDTH,
          marginRight: index === channelData.length - 1 ? 0 : ITEM_SPACING,
        }}
      >
        <ChannelItem
          item={item}
          onAddPress={() => handleAddPress(item)}
          backgroundImage={
            index === currentIndex
              ? themeImages.bg_aichannel_banner_item
              : undefined
          }
        />
      </View>
    ));
  }, [
    channelData,
    ITEM_WIDTH,
    ITEM_SPACING,
    currentIndex,
    handleAddPress,
    themeImages.bg_aichannel_banner_item,
  ]);

  const memoizedBannerView = useMemo(() => {
    if (!currentRadioID || channelData.length === 0) {
      return <View style={{ height: xmCarUIShortSpace(336) }} />;
    }
    NativeLog.d('airadio_banner', 'BannerView begin rendering.');
    return (
      <View style={styles.container}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate={0.95}
          scrollEventThrottle={16}
          bounces={false}
          overScrollMode="never"
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingLeft: PARTIAL_ITEM_WIDTH + ITEM_SPACING,
              paddingRight: PARTIAL_ITEM_WIDTH + ITEM_SPACING,
            },
          ]}
          onScrollEndDrag={handleScrollEnd}
        >
          {bannerItems}
        </ScrollView>
      </View>
    );
  }, [
    channelData,
    bannerItems,
    handleScrollEnd,
    PARTIAL_ITEM_WIDTH,
    ITEM_SPACING,
    scrollViewRef,
  ]);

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