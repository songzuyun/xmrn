import React, { useContext } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { ThemeContext } from '../../context/themeContext';
import PlayList from '../PlayList';
import PlayListControl from '../PlayListControl';
import { xmCarUIShortSpace } from '../../utils/bigScreen';


interface PlayListContainerProps {
  style?: ViewStyle;
}

const PlayListContainer = ({ style }: PlayListContainerProps) => {
  return (
    <View style={[styles.listContainer, style]}>
      <View style={{ height: xmCarUIShortSpace(104) }} />
      <PlayList/>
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

export default React.memo(PlayListContainer); 