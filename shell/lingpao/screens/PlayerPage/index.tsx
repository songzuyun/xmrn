import React, { useContext } from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemeContext } from '../../../../src/context/themeContext';
import GlobalText from '../../../../src/components/GlobalText';


const PlayerPage = () => {
  const theme = useContext(ThemeContext);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg_color }]}>
      <GlobalText 
        style={[styles.text, { color: theme.titleColor }]}
      >
        Hello World - 灵跑渠道专属播放页面
      </GlobalText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
  }
});

export default PlayerPage; 