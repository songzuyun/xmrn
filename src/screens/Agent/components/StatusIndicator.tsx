import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, StyleSheet, Animated } from 'react-native';

type StatusType = 'listening' | 'thinking' | 'suggestion';

interface BaseIndicatorProps {
  icon: any;
  type: StatusType;
}

interface ListeningProps extends BaseIndicatorProps {
  type: 'listening';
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

type StatusIndicatorProps = ListeningProps | ThinkingProps | SuggestionProps;

const BAR_COUNT = 3;
const BAR_ANIMATION_DURATION = 500;

const StatusIndicator: React.FC<StatusIndicatorProps> = (props) => {
  const { icon, type } = props;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(1);
  const [slideAnim] = useState(new Animated.Value(0));
  const animations = Array.from({ length: BAR_COUNT }, () => useRef(new Animated.Value(1)).current);

  // Listening animation effect
  useEffect(() => {
    if (type !== 'listening') return;
    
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
      setNextIndex((currentIndex + 1) % titleList.length);
      Animated.timing(slideAnim, {
        toValue: -28,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setCurrentIndex(nextIndex);
        slideAnim.setValue(28);
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, interval || 2000);

    return () => clearInterval(timer);
  }, [type, props, slideAnim, currentIndex, nextIndex]);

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
                  <Text style={styles.title}>{titleList[currentIndex]}</Text>
                </Animated.View>
              </View>
            </View>
          </>
        );
      }
    }
  };

  return (
    <View style={[
      styles.container,
      type === 'suggestion' && styles.suggestionContainer
    ]}>
      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 32,
    paddingVertical: 18,
    paddingHorizontal: 32,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    width: 360
  },
  suggestionContainer: {
    paddingVertical: 32,
    paddingHorizontal: 50,
    minWidth: 360,
    maxWidth: '90%',
    alignSelf: 'center',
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

export default React.memo(StatusIndicator); 