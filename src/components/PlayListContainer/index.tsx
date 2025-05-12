import React, { useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemeContext } from '../../context/themeContext';
import PlayList from '../PlayList';
import PlayListControl from '../PlayListControl';
import { xmCarUIShortSpace } from '../../utils/bigScreen';

interface PlayListContainerProps {
  backgroundColor: string;
}

const PlayListContainer = ({ backgroundColor }: PlayListContainerProps) => {
  return (
    <View style={[styles.listContainer, { marginBottom: xmCarUIShortSpace(104) }]}>
      <View style={{ height: xmCarUIShortSpace(104) }} />
      <PlayList backgroundColor={backgroundColor} />
      <View style={{ height: xmCarUIShortSpace(72) }} />
      <PlayListControl />
    </View>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    flex: 1,
  }
});

export default PlayListContainer; 