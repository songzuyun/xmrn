import React, { useContext, useRef } from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { ThemeContext } from '../../context/themeContext';
import IconFont from '../IconFont';
import PlayList from '../PlayList';
import PlayListControl from '../PlayListControl';
import { PlayListLocateProvider, usePlayListLocate } from '../../context/PlayListLocateContext';
import { xmCarUIShortSpace, xmCarUIShortFont } from '../../utils/bigScreen';
import { IconMap } from '../../constants/iconMap';

// 定位按钮组件
const LocateButton = () => {
  const { 
    isListReady,
    isCurrentItemVisible,
    hasScrolledToCurrentItem,
    isPositioning,
    scrollToCurrentItem 
  } = usePlayListLocate();

  // 如果还未完成首次定位，或者当前item可见，或者正在定位中，不显示按钮
  console.log('【定位按钮】渲染检查:', {
    isListReady,
    hasScrolled: hasScrolledToCurrentItem.current,
    isCurrentItemVisible,
    isPositioning: isPositioning.current,
    shouldShow: isListReady && 
                hasScrolledToCurrentItem.current && 
                !isCurrentItemVisible && 
                !isPositioning.current
  });
  
  if (!isListReady || !hasScrolledToCurrentItem.current || isCurrentItemVisible || isPositioning.current) {
    return null;
  }

  return (
    <View style={[styles.buttonContainer, { right: xmCarUIShortSpace(50), bottom: xmCarUIShortSpace(200) }]} pointerEvents="box-none">
      <TouchableOpacity
        style={[styles.locateButton, { 
          width: xmCarUIShortSpace(80), 
          height: xmCarUIShortSpace(80), 
          borderRadius: xmCarUIShortSpace(40)
        }]}
        onPress={scrollToCurrentItem}
      >
        <IconFont 
          iconName={IconMap.aim} 
          style={[styles.iconText, { fontSize: xmCarUIShortFont(40) }]}
        />
      </TouchableOpacity>
    </View>
  );
};

interface PlayListContainerProps {
  backgroundColor: string;
}

const PlayListContainer = ({ backgroundColor }: PlayListContainerProps) => {
  const theme = useContext(ThemeContext);
  const listRef = useRef<any>(null);

  const handleScrollToCurrentItem = () => {
    if (listRef.current?.scrollToCurrentItem) {
      listRef.current.scrollToCurrentItem();
    }
  };

  return (
    <PlayListLocateProvider scrollToCurrentItem={handleScrollToCurrentItem}>
      <View style={[styles.listContainer, { marginBottom: xmCarUIShortSpace(104) }]}>
        <View style={{ height: xmCarUIShortSpace(104) }} />
        <PlayList ref={listRef} backgroundColor={backgroundColor} />
        <View style={{ height: xmCarUIShortSpace(72) }} />
        <PlayListControl />
        {/* 使用内置按钮替代 */}
        {/* <LocateButton /> */}
      </View>
    </PlayListLocateProvider>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    zIndex: 2
  },
  locateButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  iconText: {
    color: '#FFFFFF'
  }
});

export default PlayListContainer; 