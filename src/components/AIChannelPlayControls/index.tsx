import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import ic_aichannel_previous from '../../appImages/ic_aichannel_previous';
import ic_aichannel_play from '../../appImages/ic_aichannel_play';
import ic_aichannel_next from '../../appImages/ic_aichannel_next';

interface PlayControlsProps {
  onPrevPress: () => void;
  onPlayPress: () => void;
  onNextPress: () => void;
  isPlaying?: boolean;
}

const PlayControls: React.FC<PlayControlsProps> = ({
  onPrevPress,
  onPlayPress,
  onNextPress,
  isPlaying = false,
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.button} 
        onPress={onPrevPress}
        activeOpacity={0.7}
      >
        <Image 
          source={ic_aichannel_previous}
          style={styles.icon}
          resizeMode="cover"
        />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.playButton} 
        onPress={onPlayPress}
        activeOpacity={0.7}
      >
        <Image 
          source={ic_aichannel_play}
          style={styles.playIcon}
          resizeMode="stretch"
        />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.button} 
        onPress={onNextPress}
        activeOpacity={0.7}
      >
        <Image 
          source={ic_aichannel_next}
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
    backgroundColor: 'red',
  },
  button: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: xmCarUIShortSpace(96),
    height: xmCarUIShortSpace(96),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: xmCarUIEle(64),
  },
  icon: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
  },
  playIcon: {
    width: xmCarUIShortSpace(96),
    height: xmCarUIShortSpace(96),
  },
});

export default PlayControls;