import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, Animated } from 'react-native';

interface SuggestionIndicatorProps {
  icon: any;
  subtitle: string;
  titleList: string[];
  interval?: number; // 轮播间隔，单位ms，默认2000
}

const SuggestionIndicator: React.FC<SuggestionIndicatorProps> = ({
  icon,
  subtitle,
  titleList,
  interval = 2000,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(1);
  const [slideAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (titleList.length <= 1) return;

    const timer = setInterval(() => {
      // 准备下一个索引
      setNextIndex((currentIndex + 1) % titleList.length);
      
      // 向上滑动动画
      Animated.timing(slideAnim, {
        toValue: -30,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        // 更新当前索引
        setCurrentIndex(nextIndex);
        // 重置位置并准备下一个
        slideAnim.setValue(30);
        // 滑入新内容
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, interval);

    return () => clearInterval(timer);
  }, [titleList, interval, slideAnim, currentIndex, nextIndex]);

  return (
    <View style={styles.card}>
      <Image source={icon} style={styles.icon} resizeMode="contain" />
      <View style={styles.textContainer}>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <View style={styles.titleContainer}>
          <Animated.View 
            style={[
              styles.titleWrapper,
              {
                transform: [{ translateY: slideAnim }],
              }
            ]}
          >
            <Text style={styles.title}>{titleList[currentIndex]}</Text>
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 32,
    paddingVertical: 32,
    paddingHorizontal: 50,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginTop: 16,
  },
  icon: {
    width: 56,
    height: 56,
    marginRight: 22,
  },
  textContainer: {
    flexDirection: 'column',
    width: 200
  },
  titleContainer: {
    height: 36,
    overflow: 'hidden',
    justifyContent: 'center',
    flex: 1,
  },
  titleWrapper: {
    position: 'absolute',
    width: '100%',
  },
  subtitle: {
    color: '#B0B0B0',
    fontSize: 20,
    marginBottom: 2,
  },
  title: {
    color: '#222',
    fontSize: 24,
    fontWeight: 'bold',
    lineHeight: 36,
    flexWrap: 'wrap',
  },
});

// 首次打开ai agent弹窗，推荐词
export default React.memo(SuggestionIndicator);
