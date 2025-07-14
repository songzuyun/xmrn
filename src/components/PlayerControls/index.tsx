import React from 'react';
import { View, StyleSheet } from 'react-native';
import TopControls from './TopControls';
import ProgressBar from './ProgressBar';
import PlayControls from './PlayControls';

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

export default React.memo(PlayerControls); 