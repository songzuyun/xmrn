import React from 'react';
import { View, StyleSheet } from 'react-native';
import TopControls from './TopControls';
import ProgressBar from './ProgressBar';
import PlayControls from './PlayControls';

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