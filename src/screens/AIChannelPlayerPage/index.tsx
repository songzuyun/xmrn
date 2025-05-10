import React, { useEffect, useState, useRef, useMemo } from 'react';
import { View, StyleSheet, Animated, NativeModules, Dimensions, Text, Image, TouchableOpacity, ImageBackground, ScaledSize, useWindowDimensions } from 'react-native';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import Banner from '../../components/AIChannelBanner';
import ChannelItem from '../../components/AIChannelBannerItem';
import AiPartTitleHeader from '../../components/AIPartTitleHeader';
import AIChannelPartList from '../../components/AIChannelPartList';
import bg_aichannel_player_back from '../../appImages/bg_aichannel_player_back';
import bg_aichannel_player_channel_list from '../../appImages/bg_aichannel_player_channel_list';
import bg_aichannel_player_header from '../../appImages/bg_aichannel_player_header';
import PlayControls from '../../components/AIChannelPlayControls';
import ic_aichannel_palyer_list from '../../appImages/ic_aichannel_palyer_list';
import { useNavigation } from '@react-navigation/native';
import GlobalText from '../../components/GlobalText';
import ChannelListDialog from '../Dialog/AIChannelPartListDialog/ChannelListDialog';
import useAIChannel, { AIChannelItem } from '../../models/AIChannel';
import { FRAMEWORK_STATUS, useWebSocket } from '../../context/webSocketService';
import requestAIChannelUnsubscribe from '../../services/requestAIChannelUnsubscribe';
import requestAIChannelSubscribe from '../../services/requestAIChannelSubscribe';

const samplePartData = [
  { id: '1', title: '哪吒2被曝字幕有翻译问题' },
  { id: '2', title: '普京公开称支持俄乌停火提议' },
  { id: '3', title: '"忍龙"到底是不是原始版本' },
  { id: '4', title: '2025版中国龙银质纪念币将发行' },
  { id: '5', title: '宇宙番外篇之MBTI守则：F' },
  { id: '6', title: '宇宙番外篇之MBTI守则：真' },
  { id: '7', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '8', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '9', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '10', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '11', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '12', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '13', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '14', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '15', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '16', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '17', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '18', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '19', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '20', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '21', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '22', title: '宇宙番外篇之MBTI守则：焦' },
  { id: '23', title: '宇宙番外篇之MBTI守则：焦' },
  
  
];

interface AIChannelPlayerPageProps {
  route: {
    params: {
      type: 'subscribe' | 'official';
      source: string;
    };
  };
}

const AIChannelPlayerPage: React.FC<AIChannelPlayerPageProps> = ({ route }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedPartId, setSelectedPartId] = useState<string | number>();
  const [isChannelListVisible, setIsChannelListVisible] = useState(false);
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation();
  const { type, source } = route.params;
  const { myList, recommendList, fetchMyChannels, fetchRecommendChannels } = useAIChannel();
  const { createRadioID, currentAIChannelItem, setCurrentAIChannelItem, loadEpisodeListInfo, aiChannelState, handleLoadMore } = useWebSocket();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const prevRadioIdRef = useRef<string | undefined>(undefined);
  const prevAIChannelStateRef = useRef<number | undefined>(undefined);

  const channelData = useMemo((): AIChannelItem[] => {
    NativeModules.Log.d("airadio_player", "getChannelData");
    if (type === 'subscribe') {
      console.log('myList:', myList);
      return myList || [];
    }
    console.log('recommendList:', recommendList);
    return recommendList || [];
  }, [type, myList, recommendList]);

  /**
   * 判断当前屏幕是否为横屏
   * @returns {boolean} true为横屏，false为竖屏
   */
  const isLandscape = (): boolean => {
    return width > height;
  };

  // 计算左侧部分的宽度
  const screenWidth = isLandscape() ? width * 0.75 : width;

  useEffect(() => {
    NativeModules.Page.fullScreen(true);
    return () => {
      NativeModules.Page.fullScreen(false);
    };
  }, []);

  useEffect(() => {
    const currentRadioId = currentAIChannelItem.radio_id;
    NativeModules.Log.d("airadio_create", "currentAIChannelItem.radio_id:" + currentRadioId + " prevRadioIdRef:" + prevRadioIdRef.current)
    if (currentRadioId != prevRadioIdRef.current) {
      if (currentRadioId === createRadioID && source === "create_radio") {
        NativeModules.Log.d("airadio_create", "刚创建的radio 播放页不做处理" )
      } else {
        setIsLoading(true);
        NativeModules.Log.d("airadio_create", "播放页正在处理的 radio_id:" + currentRadioId)
        loadEpisodeListInfo(currentRadioId);
      }
      prevRadioIdRef.current = currentRadioId;
    }
  }, [currentAIChannelItem]);

  useEffect(() => {
    NativeModules.Log.d("airadio_create", "aiChannelState changed to: " + aiChannelState + " prevAIChannelState: " + prevAIChannelStateRef.current);
    if (aiChannelState !== prevAIChannelStateRef.current) {
      if (aiChannelState === FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE) {
        setIsLoading(false);
      }
      prevAIChannelStateRef.current = aiChannelState;
    }
  }, [aiChannelState]);
  
  useEffect(() => {
    console.log('AIChannelPlayerPage type:', type);
    if (type === 'subscribe' && myList == null) {
      fetchMyChannels(false);
    }
    if (type === 'official' && recommendList == null) {
      fetchRecommendChannels(false);
    }
  }, []);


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
    }else {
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

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleChannelListPress = () => {
    navigation.navigate('AIChannelListPage')
  };

  const handlePartListClose = () => {
    setIsChannelListVisible(false);
  };

  const handlePartListPress = () => {
    setIsChannelListVisible(true);
  };

  const handleChannelItemPress = (item: { id: string | number; title: string }) => {
    // // 更新选中的频道ID
    // setSelectedPartId(item.id);
    // // 关闭弹窗
    // setIsChannelListVisible(false);
    // // 可以在这里添加其他逻辑，比如：
    // // 1. 更新当前播放的频道
    // // 2. 刷新频道内容
    // // 3. 重置播放状态
    // setIsPlaying(false);
    console.log('Selected channel:', item.title);
  };

  const handlePrevPress = () => {
    console.log('Previous track');
    // TODO: Implement previous track functionality
  };

  const handlePlayPress = () => {
    setIsPlaying(!isPlaying);
    console.log('Play/Pause');
    // TODO: Implement play/pause functionality
  };

  const handleNextPress = () => {
    console.log('Next track');
    // TODO: Implement next track functionality
  };

  const handlePartPress = (item: { id: string | number; title: string }) => {
    setSelectedPartId(item.id);
    // TODO: Implement part selection functionality
  };

  const handleLastVisibleItemExceedHalf = () => {
    NativeModules.Log.d("airadio_player", "Last visible item exceeded half.......");
    handleLoadMore(type)
    // TODO: Implement last visible item exceeded half functionality
  };

  const handleIndexChange = (index: number) => {
    NativeModules.Log.d("airadio_player", "Banner index changed to: " + index);
    if (channelData[index]) {
      setCurrentAIChannelItem(channelData[index]);
    }
  };

  const renderItem = (
    item: AIChannelItem, 
    index: number,
    options?: {
      backgroundImage?: any;
    }
  ) => {
    return <ChannelItem 
      item={item} 
      onAddPress={() => handleAddPress(item)}
      backgroundImage={options?.backgroundImage}
    />;
  };

  return (
    <View style={styles.container}>
      <View style={[styles.leftSection, { width: screenWidth }]}>
        <ImageBackground 
          source={bg_aichannel_player_header} 
          style={[styles.headerBackground, { width: screenWidth }]}
          resizeMode="stretch"
        />
        <View style={styles.mainContent}>
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton} 
              onPress={handleBackPress}
              activeOpacity={0.7}
            >
              <Image 
                source={bg_aichannel_player_back} 
                style={styles.backIcon}
                resizeMode="stretch"
              />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.channelListContainer}
              activeOpacity={0.7}
              onPress={handleChannelListPress}
            >
              <Image 
                source={bg_aichannel_player_channel_list} 
                style={styles.channelListIcon}
                resizeMode="contain"
              />
              <GlobalText style={[styles.channelListText]}>
                {"频道列表"}
              </GlobalText>
            </TouchableOpacity>
          </View>
          <View style={styles.bannerContainer}>
            <Banner 
              data={channelData} 
              renderItem={renderItem} 
              screenWidth={screenWidth}
              currentRadioId={currentAIChannelItem.radio_id}
              onLastVisibleItemExceedHalf={handleLastVisibleItemExceedHalf}
              onIndexChange={handleIndexChange}
            />
          </View>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <GlobalText style={styles.loadingText}>加载中...</GlobalText>
            </View>
          ) : (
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
                    { display: isLandscape() ? 'none' : 'flex'}]} />
                </TouchableOpacity>
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}>
                  <PlayControls
                    onPrevPress={handlePrevPress}
                    onPlayPress={handlePlayPress}
                    onNextPress={handleNextPress}
                    isPlaying={isPlaying}
                  />
                </View>
              </View>
            </View>
          )}
        </View>
      </View>

      <View style={[styles.rightSection, { display: isLandscape() ? 'flex' : 'none' }]}>
        <View style={styles.partListContainer}>
          <View style={styles.listWrapper}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <GlobalText style={styles.loadingText}>加载中...</GlobalText>
            </View>
          ) : (
            <AIChannelPartList
              items={samplePartData}
              selectedId={selectedPartId}
                onItemPress={handlePartPress}
              />
            )}
            <View style={styles.fadeOverlay} />
          </View>
        </View>
      </View>

      <ChannelListDialog
        visible={isChannelListVisible}
        onClose={handlePartListClose}
        items={samplePartData}
        onItemPress={handleChannelItemPress}
        selectedId={selectedPartId}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
  },
  leftSection: {
    backgroundColor: '#F7F9FC',
    width: '75%',
    height: '100%',
  },
  headerBackground: {
    position: 'absolute',
    width: '100%',
    height: xmCarUIShortSpace(440),
  },
  mainContent: {
    flex: 1,
    flexDirection: 'column',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    paddingTop: xmCarUIShortSpace(56),
    paddingHorizontal: xmCarUIShortSpace(56),
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bannerContainer: {
    width: '100%',
  },
  rightSection: {
    width: '25%',
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
  },
  channelListContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  channelListIcon: {
    width: xmCarUIShortSpace(40),
    height: xmCarUIShortSpace(40),
  },
  channelListText: {
    fontSize: xmCarUIShortSpace(24),
    color: '#2C2C3C',
    marginLeft: xmCarUIEle(8),
  },
  playerInfoContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  aiPartTitleHeader: {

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
  partListContainer: {
    flex: 1,
    paddingTop: xmCarUIShortSpace(80),
    paddingBottom: xmCarUIShortSpace(100),
    paddingHorizontal: xmCarUIShortSpace(32),
    paddingRight: xmCarUIShortSpace(40),
  },
  listWrapper: {
    flex: 1,
    position: 'relative',
  },
  fadeOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: xmCarUIShortSpace(120),
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    alignItems: 'center',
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
});

export default AIChannelPlayerPage; 