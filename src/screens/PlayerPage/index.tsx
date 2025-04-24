import React, { useContext, useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { PlayPageNavigationProp } from '../../routes/type';
import PlayList from '../../components/PlayList';
import PlayListControl from '../../components/PlayListControl';
import { ThemeContext } from '../../context/themeContext';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import PlayStatusContext from '../../context/playStatusContext';
import { NativeModules } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import useApp from '../../hooks/useApp';
import PlayerControls from '../../components/PlayerControls';
import CoverContainer from '../../components/PlayerControls/CoverContainer';
import HeaderRow from '../../components/HeaderRow';

const PlayerPage: React.FC<PlayPageNavigationProp> = ({ route, navigation }) => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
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

  const isLandscape = screenWidth > screenHeight;
  console.log('PlayerPage isLandscape', isLandscape);
  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: '#000000' }]}>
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
              marginTop: isLandscape ? xmCarUIShortSpace(56) : xmCarUIEle(56),
            }}
          />
          <View style={[styles.leftContentInner,{
            marginHorizontal: isLandscape ? xmCarUIEle(144) : xmCarUIShortSpace(88),
            marginBottom: isLandscape ? xmCarUIShortSpace(80) : xmCarUIEle(80)
          }]}>
            <PlayerControls />
            <CoverContainer />
          </View>
        </View>
        <View style={[styles.content, { 
          backgroundColor: '#000000',
          flex: isLandscape ? 0.27 : 0,
          display: isLandscape ? 'flex' : 'none'
        }]}>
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
    justifyContent: 'flex-end',
  },
  leftContentInner: {
    flex: 1,
    flexDirection: 'column-reverse',
  },
  content: {
    flex: 0.27,
  },
  listContainer: {
    flex: 1,
    marginBottom: xmCarUIShortSpace(104),
  },
});

export default PlayerPage; 