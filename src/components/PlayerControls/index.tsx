import React from 'react';
import { View, StyleSheet } from 'react-native';
import TopControls from './TopControls';
import ProgressBar from './ProgressBar';
import PlayControls from './PlayControls';
import playerPagePlay from '../../appImages/player_page_play';
import playerPagePause from '../../appImages/player_page_pause';
import playerPageForward15 from '../../appImages/player_page_forward15';
import playerPageBack15 from '../../appImages/player_page_back15';

interface PlayerControlsProps {
  docfullscreen?: boolean;
}

const PlayerControls: React.FC<PlayerControlsProps> = ({ docfullscreen = false }) => {
  return (
    <View style={styles.container}>
      {!docfullscreen && <TopControls />}
      <ProgressBar isFullscreen={docfullscreen}/>
      <PlayControls isFullscreen={docfullscreen}/>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
  },
});

export default PlayerControls; 