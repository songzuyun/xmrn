import React, { useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import { xmCarUIEle, xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { ThemeContext } from '../../context/themeContext';

interface PlayListItemProps {
  item: {
    orderNum: string;
    title: string;
    duration: string;
    mediaId: string;
  };
}

const PlayListItem: React.FC<PlayListItemProps> = ({ item }) => {
  const theme = useContext(ThemeContext);
  
  return (
    <View style={styles.container}>
      <View style={styles.orderNumber}>
        <GlobalText style={[styles.orderNumberText, { color: '#FFFFFF' }]}>
          {(parseInt(item.orderNum) + 1).toString()}
        </GlobalText>
      </View>
      <View style={styles.contentContainer}>
        <GlobalText 
          style={[styles.title, { color: '#FFFFFF' }]} 
          numberOfLines={1}
        >
          {item.title}
        </GlobalText>
        <GlobalText 
          style={[styles.duration, { color: '#FFFFFF' }]}
        >
          {item.duration}
        </GlobalText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: xmCarUIShortSpace(120),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  orderNumber: {
    width: xmCarUIEle(64),
    height: xmCarUIEle(64),
    marginLeft: xmCarUIEle(32),
    justifyContent: 'center',
    alignItems: 'center',
  },
  orderNumberText: {
    fontSize: xmCarUIShortFont(28),
    fontWeight: '500',
    lineHeight: xmCarUIShortFont(30),
  },
  contentContainer: {
    flex: 1,
    marginLeft: xmCarUIEle(16),
    marginRight: xmCarUIEle(32),
    justifyContent: 'center',
  },
  title: {
    fontSize: xmCarUIShortFont(28),
    fontWeight: '500',
    marginBottom: xmCarUIShortSpace(8),
  },
  duration: {
    fontSize: xmCarUIShortFont(24),
  },
});

export default PlayListItem; 