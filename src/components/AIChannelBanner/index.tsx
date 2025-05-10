import React, { useRef, useMemo, useState, useCallback, useEffect, memo } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Animated,
  Platform,
  NativeModules,
  Dimensions,
} from 'react-native';
import { xmCarUIEle, xmCarUIHSpace } from '../../utils/bigScreen';
import bg_aichannel_banner_item from '../../appImages/bg_aichannel_banner_item';

interface BannerProps {
  data: Array<any>;
  renderItem: (
    item: any, 
    index: number, 
    options?: {
      backgroundImage?: any;
    }
  ) => React.ReactNode;
  screenWidth: number;
  currentRadioId?: string;
  onLastVisibleItemExceedHalf?: () => void;
  onIndexChange?: (index: number) => void;
}

const ITEM_SPACING = xmCarUIHSpace(32);
const ITEM_COUNT = 3;

// Add deep comparison function
const areArraysEqual = (prevData: any[], nextData: any[]): boolean => {
  if (prevData.length !== nextData.length) return false;
  
  return prevData.every((item, index) => {
    const nextItem = nextData[index];
    return item.id == nextItem.id;
  });
};

const Banner: React.FC<BannerProps> = ({ data, renderItem, screenWidth, currentRadioId, onLastVisibleItemExceedHalf, onIndexChange }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const prevDataRef = useRef(data);

  console.log('banner 数据发生变化，重新绘制', {
    screenWidth,
    currentRadioId,
    dataLength: data.length,
    currentIndex
  });

  // Only log when data actually changes
  useEffect(() => {
    if (!areArraysEqual(prevDataRef.current, data)) {
      console.log('banner 数据发生变化，重新绘制', {
        screenWidth,
        currentRadioId,
        dataLength: data.length,
        currentIndex
      });
      prevDataRef.current = data;
    }
  }, [data, screenWidth, currentRadioId, currentIndex]);
  
  const { ITEM_WIDTH, PARTIAL_ITEM_WIDTH, HALF_ITEM_WIDTH } = useMemo(() => {
    const ITEM_WIDTH = (screenWidth - (ITEM_COUNT - 1) * ITEM_SPACING) / (ITEM_COUNT - 2 + 0.16);
    const HALF_ITEM_WIDTH = ITEM_WIDTH / 2;
    const PARTIAL_ITEM_WIDTH = ITEM_WIDTH * 0.08;
    return { ITEM_WIDTH, HALF_ITEM_WIDTH, PARTIAL_ITEM_WIDTH };
  }, [screenWidth]);

  const scrollViewRef = useRef<ScrollView>(null);

  const handleScrollEnd = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const itemFullWidth = ITEM_WIDTH + ITEM_SPACING;
    
    let currentStartIndex = Math.floor((offsetX - PARTIAL_ITEM_WIDTH - ITEM_SPACING) / itemFullWidth);
    if (currentStartIndex < 0) {
      currentStartIndex = 0;
    }
    
    const firstItemOffset = (offsetX - PARTIAL_ITEM_WIDTH - ITEM_SPACING) % itemFullWidth;
    const firstItemVisibleWidth = ITEM_WIDTH - firstItemOffset;
    
    let targetIndex = currentStartIndex;
    let scrollToX = 0;

    if (firstItemVisibleWidth < HALF_ITEM_WIDTH) {
      targetIndex = currentStartIndex + 1;
      scrollToX = targetIndex * itemFullWidth;
    } else {
      if (targetIndex !== 0) {
        scrollToX = targetIndex * itemFullWidth;
      }
    }

    setCurrentIndex(targetIndex);
    onIndexChange?.(targetIndex);

    requestAnimationFrame(() => {
      scrollViewRef.current?.scrollTo({
        x: scrollToX,
        animated: true,
      });
    });

    // Check if the last visible item's index exceeds half of the total data length
    if (targetIndex >= Math.floor(data.length / 2)) {
      onLastVisibleItemExceedHalf?.();
    }
  }, [ITEM_WIDTH, ITEM_SPACING, PARTIAL_ITEM_WIDTH, HALF_ITEM_WIDTH, data.length, onLastVisibleItemExceedHalf, onIndexChange]);

  const renderBannerItem = useCallback((item: any, index: number) => {
    return (
      <View
        key={index}
        style={{ 
          width: ITEM_WIDTH,
          marginRight: index === data.length - 1 ? 0 : ITEM_SPACING 
        }}
      >
        {renderItem(
          item, 
          index,
          index === currentIndex ? {
            backgroundImage: bg_aichannel_banner_item,
          } : undefined
        )}
      </View>
    );
  }, [ITEM_WIDTH, ITEM_SPACING, currentIndex, renderItem]);

  useEffect(() => {
    NativeModules.Log.d("aichannel_banner", "useEffect 一直在被执行，currentRadioId = " + currentRadioId + ", data.length = " + data.length)

    console.log('自动滚动 data.length = ' +  data.length)
    if (currentRadioId && data.length > 0) {
      data.forEach((item, index) => {
        console.log(`Banner item ${index}:`, item);
      });
      const targetIndex = data.findIndex(item => String(item.radio_id) === String(currentRadioId));
      console.log('自动滚动 targetIndex = ' + targetIndex)
      if (targetIndex >= 0) {
        const scrollToX = targetIndex * (ITEM_WIDTH + ITEM_SPACING);
        console.log('自动滚动 scrollToX = ' + scrollToX)
        requestAnimationFrame(() => {
          scrollViewRef.current?.scrollTo({
            x: scrollToX,
            animated: true,
          });
        });
        setCurrentIndex(targetIndex);
      }
    }
  }, [currentRadioId, data, ITEM_WIDTH, ITEM_SPACING]);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate={0.95}
        scrollEventThrottle={16}
        bounces={false}
        overScrollMode='never'
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingLeft: PARTIAL_ITEM_WIDTH + ITEM_SPACING,
            paddingRight: PARTIAL_ITEM_WIDTH + ITEM_SPACING,
          }
        ]}
        onMomentumScrollEnd={handleScrollEnd}
      >
        {data.map(renderBannerItem)}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  scrollContent: {
    alignItems: 'center',
  },
});

export default memo(Banner, (prevProps, nextProps) => {
  // Only re-render if data actually changes
  return areArraysEqual(prevProps.data, nextProps.data);
}); 