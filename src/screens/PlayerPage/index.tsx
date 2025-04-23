import React, { useContext, useState, useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions, Image } from 'react-native';
import { PlayPageNavigationProp } from '../../routes/type';
import PlayList from '../../components/PlayList';
import PlayListControl from '../../components/PlayListControl';
import { ThemeContext } from '../../context/themeContext';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import icon_arrow_right from '../../appImages/icon_arrow_right';
import PlayStatusContext, { PlaybackState } from '../../context/playStatusContext';
import { NativeModules } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import useApp from '../../hooks/useApp';
import { Touch } from '@xmly/rn-components';
import PlayerControls from '../../components/PlayerControls';
import CoverImage from '../../components/CoverImage';
import scene_listen_mask from '../../appImages/scene_listen_mask';
import GlobalText from '../../components/GlobalText';
import IconFont from '../../components/IconFont';

const PlayerPage: React.FC<PlayPageNavigationProp> = ({ route, navigation }) => {
  const { width } = useWindowDimensions();
  const theme = useContext(ThemeContext);
  const playStatus = useContext(PlayStatusContext);
  const { nativeInfo } = useApp();
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const handleBack = () => {
    navigation.goBack();
    if (
      nativeInfo.initData?.title &&
      nativeInfo.initData?.cardid &&
      nativeInfo.initData?.cardSegmentId
    ) {
      // 直接打开二级页，需销毁RN容器
      NativeModules.Page.finish(1, null);
    }
  };

  const handlePlayPause = () => {
    if (playStatus.state === PlaybackState.STATE_PLAYING) {
      NativeModules.RNAudioPlayer.pause();
    } else {
      NativeModules.RNAudioPlayer.play();
    }
  };

  const handlePrevious = () => {
    NativeModules.RNAudioPlayer.skipToPrevious();
  };

  const handleNext = () => {
    NativeModules.RNAudioPlayer.skipToNext();
  };

  const handleBackward = () => {
    NativeModules.RNAudioPlayer.seekTo(Math.max(0, currentTime - 15));
  };

  const handleForward = () => {
    NativeModules.RNAudioPlayer.seekTo(Math.min(duration, currentTime + 15));
  };

  return (
    <View style={[styles.container, { backgroundColor: '#000000' }]}>
      <View style={styles.mainContent}>
        <View style={styles.leftContent}>
          <Touch
            onPress={handleBack}
            hitSlop={{
              top: xmCarUIShortSpace(10),
              bottom: xmCarUIShortSpace(10),
              left: xmCarUIShortSpace(5),
              right: xmCarUIShortSpace(5),
            }}
            style={styles.backButton}>
            <Image
              source={icon_arrow_right}
              style={[styles.iconArrow, { tintColor: '#FFFFFF' }]}
            />
          </Touch>
          <View style={styles.leftContentInner}>
            <PlayerControls
              currentTime={currentTime}
              duration={duration}
              onPlayPause={handlePlayPause}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onBackward={handleBackward}
              onForward={handleForward}
            />
            <View style={styles.coverContainer}>
              <View style={styles.coverWrapper}>
                <CoverImage
                  cover={playStatus.mediaInfo?.cover}
                  playerId={playStatus.mediaInfo?.album_id}
                  style={{ height: xmCarUIShortSpace(360), width: xmCarUIShortSpace(400) }}
                />
                <Image 
                  source={scene_listen_mask}
                  style={styles.maskImage}
                  resizeMode="stretch"
                />
              </View>
              <View style={styles.titleContainer}>
                <GlobalText
                  style={styles.title}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {playStatus.mediaInfo?.title || ''}
                </GlobalText>
                <View style={styles.albumRow}>
                  <GlobalText 
                    style={styles.albumTitle}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    专辑: 喜马讲书
                  </GlobalText>
                  <Touch style={styles.subscribeButton}>
                    <View style={styles.subscribeButtonInner}>
                      <IconFont iconName="subscribe" style={[styles.subscribeIcon, { color: '#FFFFFF' }]} />
                      <GlobalText style={styles.subscribeText}>
                        订阅
                      </GlobalText>
                    </View>
                  </Touch>
                </View>
              </View>
            </View>
          </View>
        </View>
        <View style={[styles.content, { backgroundColor: '#000000'}]}>
          <View style={styles.listContainer}>
            <View style={{ height: xmCarUIShortSpace(104) }} />
            <PlayList />
            <View style={{ height: xmCarUIShortSpace(72) }} />
            <PlayListControl />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  leftContent: {
    flex: 0.73,
    paddingHorizontal: xmCarUIEle(144),
    paddingBottom: xmCarUIEle(80),
    justifyContent: 'flex-end',
  },
  leftContentInner: {
    flexDirection: 'column-reverse',
  },
  content: {
    flex: 0.27,
  },
  listContainer: {
    flex: 1,
    marginBottom: xmCarUIShortSpace(104),
  },
  backButton: {
    position: 'absolute',
    top: xmCarUIShortSpace(56),
    left: xmCarUIEle(56),
    zIndex: 1,
  },
  iconArrow: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
  },
  coverContainer: {
    height: xmCarUIEle(368),
    marginTop: xmCarUIEle(78),
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  coverWrapper: {
    position: 'relative',
  },
  titleContainer: {
    marginLeft: xmCarUIEle(10),
    marginTop: xmCarUIShortSpace(20),
    flex: 1,
  },
  title: {
    fontSize: xmCarUIEle(40),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  albumRow: {
    marginTop: xmCarUIShortSpace(16),
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: xmCarUIEle(42),
  },
  albumTitle: {
    fontSize: xmCarUIEle(28),
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
    marginRight: xmCarUIEle(32),
    flexShrink: 1,
    minWidth: 0,
    lineHeight: xmCarUIEle(42),
    height: xmCarUIEle(42),
    textAlignVertical: 'center',
  },
  subscribeButton: {
    width: xmCarUIEle(160),
    height: xmCarUIEle(42),
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: xmCarUIEle(100),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  subscribeButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
    paddingTop: 1,
  },
  subscribeIcon: {
    fontSize: xmCarUIEle(24),
    lineHeight: xmCarUIEle(24),
  },
  subscribeText: {
    marginLeft: xmCarUIEle(8),
    fontSize: xmCarUIEle(24),
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: xmCarUIEle(34),
  },
  maskImage: {
    position: 'absolute',
    bottom: 0,
    left: xmCarUIEle(-100),
    width: xmCarUIEle(600),
    height: xmCarUIEle(120),
    zIndex: 0,
  },
});

export default PlayerPage; 