import React, { useContext, useEffect, useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { PlayPageNavigationProp } from '../../routes/type';
import { ThemeContext } from '../../context/themeContext';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import PlayStatusContext from '../../context/playStatusContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import { NativeModules } from 'react-native';
import useApp from '../../hooks/useApp';
import PlayerControls from '../../components/PlayerControls';
import CoverContainer from '../../components/PlayerControls/CoverContainer';
import HeaderRow from '../../components/HeaderRow';
import PlayListContainer from '../../components/PlayListContainer';
import SyncInfoBar from '../../components/PlayerControls/SyncInfoBar';

const PlayerPage: React.FC<PlayPageNavigationProp> = ({ route, navigation }) => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const theme = useContext(ThemeContext);
  const playStatus = useContext(PlayStatusContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const { nativeInfo, isDarkMode, userInfo } = useApp();
  console.log('PlayerPage playStatus', playStatus);
  useEffect(() => {
    NativeModules.RNAudioPlayer.isEntryPlayer(true);
    NativeModules.Page.fullScreen(true);
    return () => {
      NativeModules.RNAudioPlayer.isEntryPlayer(false);
      NativeModules.Page.fullScreen(false);
    };
  }, []);

  const isLandscape = screenWidth > screenHeight;
  console.log('PlayerPage isLandscape', isLandscape);
  const handleBack = () => {
    navigation.goBack();
  };

  const backgroundColor = useMemo(() => {
    return pageInfo.spatialdominantColor || '#000000';
  }, [pageInfo.spatialdominantColor]);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={styles.mainContent}>
        <View style={[
          styles.leftContent, 
          { 
            flex: isLandscape ? 0.73 : 1
          }
        ]}>
          <HeaderRow
            onPressBack={handleBack}
            isLandscape={isLandscape}
            style={{
              marginTop: isLandscape ? xmCarUIShortSpace(44) : xmCarUIEle(44),
            }}
            albumId={playStatus.mediaInfo?.album_id}
            trackId={playStatus.mediaInfo?.track_id}
            priorLogin={userInfo?.loginStatus === 1}
          />
          <View style={[styles.leftContentInner,{
            marginHorizontal: isLandscape ? xmCarUIEle(144) : xmCarUIShortSpace(88),
            marginBottom: isLandscape ? xmCarUIShortSpace(80) : xmCarUIEle(80)
          }]}>
            <PlayerControls />
            <View style={{height: isLandscape ? xmCarUIShortSpace(54) : xmCarUIEle(54) }}></View>
            <CoverContainer />
            <View style={{height: isLandscape ? xmCarUIShortSpace(32) : xmCarUIEle(32) }}></View>
            <View style={{ alignItems: 'center',width: isLandscape ? xmCarUIShortSpace(360) : xmCarUIEle(360) }}>
              <SyncInfoBar />
            </View>
          </View>
        </View>
        <View style={[styles.content, { 
          backgroundColor,
          flex: isLandscape ? 0.27 : 0,
          display: isLandscape ? 'flex' : 'none',
          position: 'relative',
        }]}>
          <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.2)' }]} />
          <PlayListContainer backgroundColor={backgroundColor} />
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
    justifyContent: 'flex-end',
  },
  leftContentInner: {
    flex: 1,
    flexDirection: 'column-reverse',
  },
  content: {
    flex: 0.27,
    position: 'relative',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});

export default PlayerPage; 