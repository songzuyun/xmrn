import React, { useContext, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import PlayStatusContext from '../../context/playStatusContext';
import useRNImage from '../../hooks/useRNImage';

const PlayControls: React.FC = () => {

  const playStatus = useContext(PlayStatusContext);
  const themeImages = useRNImage()

  const handlePrevPress = () => {

  };

  const handlePlayPress = () => {

  };

  const handleNextPress = () => {

  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.button} 
        onPress={handlePrevPress}
        activeOpacity={0.7}
      >
        <Image 
          source={themeImages.ic_aichannel_previous}
          style={styles.icon}
          resizeMode="cover"
        />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.playButton} 
        onPress={handlePlayPress}
        activeOpacity={0.7}
      >
        <Image 
          source={themeImages.ic_aichannel_play}
          style={styles.playIcon}
          resizeMode="stretch"
        />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleNextPress}
        activeOpacity={0.7}
      >
        <Image 
          source={themeImages.ic_aichannel_next}
          style={styles.icon}
          resizeMode="cover"
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  button: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: xmCarUIShortSpace(144),
    height: xmCarUIShortSpace(144),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: xmCarUIEle(64),
  },
  icon: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
  },
  playIcon: {
    width: xmCarUIShortSpace(144),
    height: xmCarUIShortSpace(144),
  },
});

export default PlayControls;