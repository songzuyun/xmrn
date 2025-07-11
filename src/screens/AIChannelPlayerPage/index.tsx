import React, { useEffect, useState, useRef, useMemo, useCallback, useContext } from 'react';
import { View, StyleSheet, Animated, NativeModules, Dimensions, Text, Image, TouchableOpacity, ImageBackground, ScaledSize, useWindowDimensions } from 'react-native';
import { xmCarUIEle, xmCarUIShortSpace, xmCarUIVSpace } from '../../utils/bigScreen';
import Banner from '../../components/AIChannelBanner';
import AIChannelPartList from '../../components/AIChannelPartList';
import { useNavigation } from '@react-navigation/native';
import { RootNavigationProps } from '../../routes/type';
import GlobalText from '../../components/GlobalText';
import AIChannelPlayerInfo from '../../components/AIChannelPlayerInfo';
import { ThemeContext } from '../../context/themeContext';
import useRNImage from '../../hooks/useRNImage';
import { PageType } from '../../types/pageType';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import NativePage from '../../specs/NativePage';
import { AI_CHANNEL_STATUS, useAiChannelInfoStatus } from '../../context/webSocketService';
import LinearGradient from 'react-native-linear-gradient';
import StatusBarView from '../../components/StatusBarView';
import NativeLog from '../../specs/NativeLog';
import NativeActivityConfig from '../../specs/NativeActivityConfig';
import NativeAgent from '../../specs/NativeAgent';
import aiChannelEventReport from '../../aiChannelEventReport';

interface AIChannelPlayerPageProps {
  route: {
    params: {
      source: string;
      sourceRadioId: string;
      radioType?: string;
    };
  };
}

const AIChannelPlayerPage: React.FC<AIChannelPlayerPageProps> = ({ route }) => {

  console.log('player_page', "AIChannelPlayerPage 被渲染.....");

  const { width, height } = useWindowDimensions();
  const navigation = useNavigation<RootNavigationProps>();
  const { source, sourceRadioId, radioType } = route.params;
  const theme = useContext(ThemeContext);
  const themeImages = useRNImage()
  const aiChannelInfoStatus = useAiChannelInfoStatus()
  const containerRef = useRef<View>(null);
  const [status_bar_height, set_status_bar_height] = useState(0);
  const [containerLayout, setContainerLayout] = useState<{
    width: number;
    height: number;
    visible: boolean;
  }>({
    width: 0,
    height: 0,
    visible: true
  });

  useEffect(() => {
    const get_system_bar_height = async () => {
      try {
        const system_bar_height = await NativeActivityConfig.getSystemBarHeight();
        NativeLog.d("ai_player_page", "状态栏高度：" + system_bar_height.statusBarHeight);
        if (system_bar_height.statusBarHeight > 0) {
          set_status_bar_height(system_bar_height.statusBarHeight - xmCarUIVSpace(34));
        } else {
          set_status_bar_height(system_bar_height.statusBarHeight);
        }
      } catch (error) {
        NativeLog.d("normai_player_pageal_page", "获取状态栏高度抛出异常：" + error);
        console.log('获取状态栏高度失败:', error);
      }
    };

    get_system_bar_height();
  }, []);

  const isLandscape = useMemo(() => {
    NativeLog.d("ai_player_page", "width: " + width + ", height: " + height);
    return width > height;
  }, [width, height]);

  // 计算左侧部分的宽度
  const screenWidth = useMemo(() => {
    NativeLog.d("ai_player_page", "屏幕宽度：" + width);
    return isLandscape ? width * 0.73 : width;
  }, [isLandscape, width]);

  useEffect(() => {
    NativeRNAudioPlayer.isEntryPlayer(true);
    NativePage.setPageType(PageType.PAGE_TYPE_PLAYER);

    const unsubscribeFocus = navigation.addListener('focus', () => {
      // 页面获得焦点时重新设置全屏
      NativePage.setPageType(PageType.PAGE_TYPE_PLAYER);

      NativeRNAudioPlayer.isEntryPlayer(true);
    });

    const unsubscribeBlur = navigation.addListener('blur', () => {
      // 页面失去焦点时退出全屏
      NativePage.setPageType(PageType.PAGE_TYPE_HOME);
      NativeRNAudioPlayer.isEntryPlayer(false);
    });

    return () => {
      NativePage.setPageType(PageType.PAGE_TYPE_HOME);
      NativeRNAudioPlayer.isEntryPlayer(false);
      unsubscribeFocus()
      unsubscribeBlur()
    };
  }, []);

  useEffect(() => {
    if (aiChannelInfoStatus === AI_CHANNEL_STATUS.ERROR) {
      NativeAgent.stopInteractive();
      navigation.goBack();
    }
  }, [aiChannelInfoStatus])

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleChannelListPress = useCallback(() => {
    aiChannelEventReport.channelListEntrance({ channelId: "", channelName: "", currPage: "AI电台-播放页", xmRequestId: "" })
    navigation.navigate('AIChannelListPage')
  }, [navigation]);

  const handleContainerLayout = useCallback((event: any) => {
    const { width, height } = event.nativeEvent.layout;
    NativeLog.d("ai_player_page", `Container layout changed - Width: ${width}, Height: ${height}`);
    setContainerLayout(prev => ({
      ...prev,
      width,
      height
    }));
  }, []);

  useEffect(() => {
    const checkVisibility = () => {
      if (containerRef.current) {
        containerRef.current.measure((x, y, width, height, pageX, pageY) => {
          const isVisible = width > 0 && height > 0;
          NativeLog.d("ai_player_page", `Container visibility changed - Visible: ${isVisible}, Width: ${width}, Height: ${height}`);
          setContainerLayout(prev => ({
            ...prev,
            visible: isVisible
          }));
        });
      }
    };

    // Check visibility initially and when dimensions change
    checkVisibility();
    const interval = setInterval(checkVisibility, 1000);

    return () => clearInterval(interval);
  }, []);

  NativeLog.d("ai_player_page", "进入 AIChannelPlayerPage 页面渲染。。。。");

  return (
      <View 
        ref={containerRef}
        style={[styles.container, { backgroundColor: theme.bg_color }]}
      >
        <View style={[styles.leftSection, { width: screenWidth, paddingTop: xmCarUIShortSpace(status_bar_height), backgroundColor: theme.aichannel_player_leftseciton_bg_color }]}>
          <ImageBackground
            source={themeImages.bg_aichannel_player_header}
            style={[styles.headerBackground, { width: screenWidth }]}
            resizeMode="stretch"
          />
          <View style={styles.mainContent}>
            <View style={styles.header}>

              <View style={{flexDirection: 'row', flex: 1, alignItems: 'center'}}>

                <TouchableOpacity
                  style={styles.backButton}
                  onPress={handleBackPress}
                  activeOpacity={0.7}
                  accessible={true}
                  accessibilityLabel="返回"
                >
                  <Image
                    source={themeImages.ic_aichannel_player_back}
                    style={styles.backIcon}
                    resizeMode="stretch"
                  />
                </TouchableOpacity>

                <GlobalText 
                  style={[styles.aiGeneratedText, { color: theme.aichannel_player_channel_list_text_color }]}
                  numberOfLines={1}
                >
                   {"以下内容由AI编排和生成"}
                </GlobalText>

              </View>

              <TouchableOpacity
                style={styles.channelListContainer}
                activeOpacity={0.7}
                onPress={handleChannelListPress}
              >
                <Image
                  source={themeImages.ic_aichannel_player_channel_list}
                  style={[styles.channelListIcon, { opacity: 0.6 }]}
                  resizeMode="contain"
                />
                <GlobalText style={[styles.channelListText, { color: theme.aichannel_player_channel_list_text_color }]}>
                  {"频道列表"}
                </GlobalText>
              </TouchableOpacity>
            </View>
            <View style={styles.bannerContainer}>
              <Banner
                screenWidth={screenWidth}
                source={source}
                sourceRadioId={sourceRadioId}
                radioType={radioType}
              />
            </View>
            <AIChannelPlayerInfo isLandscape={isLandscape} />
          </View>
        </View>

        <View style={[styles.rightSection, { display: isLandscape ? 'flex' : 'none' }, {paddingTop: xmCarUIShortSpace(status_bar_height), backgroundColor: theme.aichannel_player_rightseciton_bg_color }]}>
          <View style={styles.partListContainer}>
            <View style={styles.listWrapper}>
              <AIChannelPartList />
            </View>
          </View>
          {/* <View style={[styles.fadeOverlay, {backgroundColor: theme.aichannel_player_overlay_bg_color}]} pointerEvents="none" /> */}

          <LinearGradient
            colors={['transparent', theme.aichannel_player_overlay_bg_color]}
            style={[styles.fadeOverlay, { height: xmCarUIShortSpace(250) }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            pointerEvents="none"
          />

        </View>

      </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  leftSection: {
    backgroundColor: '#F7F9FC',
    width: '73%',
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
    width: '27%',
    height: '100%',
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
    paddingTop: xmCarUIEle(1.5),
  },
  aiGeneratedText: {
    fontSize: xmCarUIShortSpace(24),
    textAlignVertical: 'center',
    marginLeft: xmCarUIEle(16),
    flex: 1,
    flexWrap: 'nowrap',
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
    width: '100%',
    bottom: 0,
    left: 0,
    right: 0,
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