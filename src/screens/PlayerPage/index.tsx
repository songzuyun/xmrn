import React, { useContext, useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions, Image } from 'react-native';
import { PlayPageNavigationProp } from '../../routes/type';
import PlayList from '../../components/PlayList';
import PlayListControl from '../../components/PlayListControl';
import { ThemeContext } from '../../context/themeContext';
import { xmCarUIEle, xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import icon_arrow_right from '../../appImages/icon_arrow_right';
import PlayStatusContext from '../../context/playStatusContext';
import { NativeModules } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import useApp from '../../hooks/useApp';
import { Touch, FastImage, BetterImage } from '@xmly/rn-components';
import PlayerControls from '../../components/PlayerControls';
import scene_listen_mask from '../../appImages/scene_listen_mask';
import GlobalText from '../../components/GlobalText';
import IconFont from '../../components/IconFont';
import default_album_cover_dark from '../../appImages/default_album_cover_dark';
import default_album_cover_light from '../../appImages/default_album_cover_light';
import CoverContainer from '../../components/PlayerControls/CoverContainer';

const PlayerPage: React.FC<PlayPageNavigationProp> = ({ route, navigation }) => {
  const { width } = useWindowDimensions();
  const theme = useContext(ThemeContext);
  const playStatus = useContext(PlayStatusContext);
  const { nativeInfo, isDarkMode } = useApp();
  console.log('PlayerPage playStatus', playStatus);
  useEffect(() => {
    NativeModules.RNAudioPlayer.isEntryPlayer(true);
    return () => {
      NativeModules.RNAudioPlayer.isEntryPlayer(false);
    };
  }, []);

  const handleBack = () => {
    navigation.goBack();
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
            <PlayerControls />
            <CoverContainer />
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
  listContainer: {
    flex: 1,
    marginBottom: xmCarUIShortSpace(104),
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
  cover: {
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
  },
  maskImage: {
    position: 'absolute',
    bottom: 0,
    left: xmCarUIEle(-100),
    width: xmCarUIEle(600),
    height: xmCarUIEle(120),
    zIndex: 0,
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
  },
  subscribeIcon: {
    fontSize: xmCarUIShortFont(32),
    lineHeight: xmCarUIShortSpace(32),
  },
  subscribeText: {
    marginLeft: xmCarUIEle(8),
    fontSize: xmCarUIShortFont(24),
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: xmCarUIShortSpace(32),
  },
});

export default PlayerPage; 