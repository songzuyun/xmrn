import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, StyleSheet, Animated } from 'react-native';

type StatusType = 'listening' | 'thinking' | 'suggestion' | 'replying';

interface BaseIndicatorProps {
  icon: any;
  type: StatusType;
}

interface ListeningProps extends BaseIndicatorProps {
  type: 'listening';
  text?: string;
}

interface ReplyingProps extends BaseIndicatorProps {
  type: 'replying';
  text?: string;
}

interface ThinkingProps extends BaseIndicatorProps {
  type: 'thinking';
  text: string;
  subtitle?: string;
}

interface SuggestionProps extends BaseIndicatorProps {
  type: 'suggestion';
  subtitle: string;
  titleList: string[];
  interval?: number;
}

type ChatComponentProps = ListeningProps | ReplyingProps | ThinkingProps | SuggestionProps;

const BAR_COUNT = 3;
const BAR_ANIMATION_DURATION = 500;

// 工具函数：截断字符串，超出10个字符加省略号
const limitText = (text: string | undefined, maxLength = 6): string => {
  if (!text) return '';
  return text.length > maxLength ? text.slice(0, maxLength) + '…' : text;
};

const ChatComponent: React.FC<ChatComponentProps> = (props) => {
  const { icon, type } = props;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideAnim] = useState(new Animated.Value(0));
  const animations = Array.from({ length: BAR_COUNT }, () => useRef(new Animated.Value(1)).current);

  // Listening & Replying animation effect
  useEffect(() => {
    if (type !== 'listening' && type !== 'replying') return;

    let isMounted = true;
    const animate = (index: number) => {
      if (!isMounted) return;
      Animated.sequence([
        Animated.timing(animations[index], {
          toValue: 1.8,
          duration: BAR_ANIMATION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(animations[index], {
          toValue: 1,
          duration: BAR_ANIMATION_DURATION,
          useNativeDriver: true,
        }),
      ]).start(() => animate(index));
    };

    animations.forEach((_, i) => {
      setTimeout(() => animate(i), i * 150);
    });

    return () => {
      isMounted = false;
      animations.forEach(anim => anim.stopAnimation());
    };
  }, [type, animations]);

  // Suggestion carousel effect
  useEffect(() => {
    if (type !== 'suggestion') return;
    const { titleList, interval } = props.type === 'suggestion' ? props : { titleList: [], interval: 2000 };
    if (titleList.length <= 1) return;

    const timer = setInterval(() => {
      Animated.timing(slideAnim, {
        toValue: -28,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setCurrentIndex(prev => (prev + 1) % titleList.length);
        slideAnim.setValue(28);
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, interval || 2000);

    return () => clearInterval(timer);
  }, [type, slideAnim, props]);

  const renderContent = () => {
    switch (type) {
      case 'listening':
        return (
          <>
            <View style={styles.iconWaveContainer}>
              <Image source={icon} style={styles.icon} resizeMode="contain" />
              <View style={styles.waveBars}>
                {animations.map((anim, idx) => (
                  <Animated.View
                    key={idx}
                    style={[
                      styles.bar,
                      { transform: [{ scaleY: anim }] },
                    ]}
                  />
                ))}
              </View>
            </View>
            <Text style={styles.text}>{props.text || '聆听中...'}</Text>
          </>
        );

      case 'replying':
        return (
          <>
            <View style={styles.iconWaveContainer}>
              <Image source={icon} style={styles.icon} resizeMode="contain" />
            </View>
            <Text style={styles.text}>{props.text}</Text>
          </>
        );

      case 'thinking':
        return (
          <>
            <Image source={icon} style={styles.icon} resizeMode="contain" />
            <View style={styles.textContainer}>
              <Text style={styles.text}>{props.text}</Text>
              <Text style={styles.subtitle}>{props.subtitle || '思考中...'}</Text>
            </View>
          </>
        );

      case 'suggestion': {
        const { subtitle, titleList } = props.type === 'suggestion' ? props : { subtitle: '', titleList: [] };
        return (
          <>
            <Image source={icon} style={styles.icon} resizeMode="contain" />
            <View style={styles.textContainer}>
              <Text style={styles.subtitle}>{subtitle}</Text>
              <View style={styles.titleContainer}>
                <Animated.View
                  style={[
                    styles.titleWrapper,
                    { transform: [{ translateY: slideAnim }] }
                  ]}
                >
                  <Text
                    style={styles.title}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {limitText(titleList[currentIndex] || '')}
                  </Text>
                </Animated.View>
              </View>
            </View>
          </>
        );
      }
    }
  };

  return (
    <View style={styles.container}>
      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 32,
    width: 360
  },

  iconWaveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  icon: {
    width: 56,
    height: 56,
    marginRight: 16,
  },
  waveBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 24,
    width: 22,
    justifyContent: 'space-between',
  },
  bar: {
    width: 4,
    height: 16,
    borderRadius: 2,
    backgroundColor: '#FF4D4F',
    marginHorizontal: 1,
  },
  textContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  text: {
    fontSize: 24,
    color: '#222',
    fontWeight: '500',
  },
  subtitle: {
    fontSize: 20,
    color: '#B0B0B0',
    marginBottom: 4,
  },
  titleContainer: {
    height: 28,
    overflow: 'hidden',
    justifyContent: 'center',
    flex: 1,
  },
  titleWrapper: {
    width: '100%',
    justifyContent: 'center',
  },
  title: {
    color: '#222',
    fontSize: 24,
    fontWeight: 'bold',
    lineHeight: 28,
    flexWrap: 'wrap',
  },
});

export default React.memo(ChatComponent); 