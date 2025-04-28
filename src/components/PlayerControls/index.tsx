import React from 'react';
import { View, StyleSheet } from 'react-native';
import TopControls from './TopControls';
import ProgressBar from './ProgressBar';
import PlayControls from './PlayControls';
import playerPagePlay from '../../appImages/player_page_play';
import playerPagePause from '../../appImages/player_page_pause';
import playerPageForward15 from '../../appImages/player_page_forward15';
import playerPageBack15 from '../../appImages/player_page_back15';

const PlayerControls: React.FC = () => {
  return (
    <View style={styles.container}>
      <TopControls />
      <ProgressBar />
      <PlayControls />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
  },
});

export default PlayerControls; 