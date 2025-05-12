import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { View, StyleSheet, Animated, NativeModules, Dimensions, Text, Image, TouchableOpacity, ImageBackground, ScaledSize, useWindowDimensions } from 'react-native';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import Banner from '../../components/AIChannelBanner';
import AIChannelPartList from '../../components/AIChannelPartList';
import bg_aichannel_player_back from '../../appImages/bg_aichannel_player_back';
import bg_aichannel_player_channel_list from '../../appImages/bg_aichannel_player_channel_list';
import bg_aichannel_player_header from '../../appImages/bg_aichannel_player_header';
import { useNavigation } from '@react-navigation/native';
import GlobalText from '../../components/GlobalText';
<<<<<<< HEAD
import ChannelListDialog from '../Dialog/AIChannelPartListDialog';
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
=======
import AIChannelPlayerInfo from '../../components/AIChannelPlayerInfo';
>>>>>>> 5e40fead73bdf2fcc778cb51c845ee0db925e5f7

interface AIChannelPlayerPageProps {
  route: {
    params: {
      type: 'subscribe' | 'official';
      source: string;
      radioId: string;
    };
  };
}

const AIChannelPlayerPage: React.FC<AIChannelPlayerPageProps> = ({ route }) => {

  console.log('player_page', "AIChannelPlayerPage 被渲染.....");

  const { width, height } = useWindowDimensions();
  const navigation = useNavigation();
  const { type, source, radioId } = route.params;

  const isLandscape = useMemo(() => {
    return width > height;
  }, [width, height]);

  // 计算左侧部分的宽度
  const screenWidth = useMemo(() => {
    return isLandscape ? width * 0.75 : width;
  }, [isLandscape, width]);

  useEffect(() => {
    NativeModules.Page.fullScreen(true);
    return () => {
      NativeModules.Page.fullScreen(false);
    };
  }, []);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleChannelListPress = useCallback(() => {
    navigation.navigate('AIChannelListPage')
  }, [navigation]);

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
              screenWidth={screenWidth}
              type={type}
              source={source}
              radioId={radioId}
            />
          </View>
          <AIChannelPlayerInfo isLandscape={isLandscape} />
        </View>
      </View>

      <View style={[styles.rightSection, { display: isLandscape ? 'flex' : 'none' }]}>
        <View style={styles.partListContainer}>
          <View style={styles.listWrapper}>
            <AIChannelPartList />
            <View style={styles.fadeOverlay} />
          </View>
        </View>
      </View>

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