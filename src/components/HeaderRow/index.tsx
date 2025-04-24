import React from 'react';
import { StyleSheet, View, Image, ViewStyle, ImageStyle } from 'react-native';
import { Touch } from '@xmly/rn-components';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import icon_arrow_right from '../../appImages/icon_arrow_right';

interface HeaderRowProps {
  onPressBack: () => void;
  isLandscape: boolean;
  style?: ViewStyle;
}

const HeaderRow: React.FC<HeaderRowProps> = ({ onPressBack, isLandscape, style }) => {
  return (
    <View style={[styles.headerRow, style]}>
      <Touch
        onPress={onPressBack}
        hitSlop={{
          top: xmCarUIShortSpace(10),
          bottom: xmCarUIShortSpace(10),
          left: xmCarUIShortSpace(5),
          right: xmCarUIShortSpace(5),
        }}
        style={[styles.backButton, {
          marginLeft: isLandscape ? xmCarUIEle(56) : xmCarUIShortSpace(56),
        }]}>
        <Image
          source={icon_arrow_right}
          style={[styles.iconArrow, { tintColor: '#FFFFFF' }]} // Assuming white icon for now, could be a prop
        />
      </Touch>
      {/* Add other header elements here if needed */}
    </View>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    // Removed marginTop, will be applied via prop or parent style
  },
  backButton: {
    height: xmCarUIShortSpace(48),
    justifyContent: 'center',
    // Removed marginLeft, handled inline with isLandscape prop
  },
  iconArrow: {
    width: xmCarUIShortSpace(48),
    height: xmCarUIShortSpace(48),
  },
});

export default HeaderRow; 