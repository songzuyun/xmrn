import React, { useContext, useEffect, useRef, useState } from 'react';
import { View, Text, Image, StyleSheet, Animated, TextStyle } from 'react-native';
import { xmCarUIEle, xmCarUIFix, xmCarUIFont, xmCarUIHSpace, xmCarUIIcon, xmCarUIShortFont, xmCarUIVSpace } from '../../../utils/bigScreen';
import { ThemeContext } from '../../../context/themeContext';
import LottieView from 'lottie-react-native';

type StatusType = 'listening' | 'thinking' | 'suggestion' | 'replying';

interface BaseIndicatorProps {
  icon: any;
  type: StatusType;
  isShow: boolean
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
  const theme = useContext(ThemeContext);
  const { icon, type, isShow } = props;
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
          <View style={styles.listeningBox}>
            <View style={[styles.iconWaveContainer, styles.iconListening]}>
              <LottieView
                source={require('../../../assets/animations/listening.json')}
                autoPlay
                loop
                style={styles.icon}
                resizeMode="contain"
              />
            </View>
            <Text numberOfLines={1} ellipsizeMode="clip" style={[styles.text, styles.maxText, { color: theme.listColor }]}>{props.text || '聆听中...'}</Text>
          </View>
        );
      case 'replying':
        return (
          <>
            <View style={styles.iconWaveContainer}>
              <LottieView
                source={require('../../../assets/animations/default.json')} // 指向你的 JSON 文件
                autoPlay
                loop
                style={styles.icon}
                resizeMode="contain"
              />

            </View>
            <Text style={[styles.text, styles.replyingText, { color: theme.listColor }]} numberOfLines={1}>{props.text}</Text>
          </>
        );
      case 'thinking':
        return (
          <>
            <LottieView
              source={require('../../../assets/animations/thinking.json')}
              autoPlay
              loop
              style={styles.icon}
              resizeMode="contain"
            />
            <View style={styles.textContainer}>
              <Text style={[styles.text, { color: theme.listColor }]} numberOfLines={1}>{limitText(props.text || '')}</Text>
              <Text style={[styles.subtitle, { color: theme.mediumTextColor }]}>{props.subtitle || '思考中...'}</Text>
              <Text style={[styles.text, { color: theme.listColor }]} numberOfLines={1}>{limitText(props.text || '')}</Text>
              <Text style={[styles.subtitle, { color: theme.mediumTextColor }]}>{props.subtitle || '思考中...'}</Text>
            </View>
          </>
        );
      case 'suggestion': {
        const { subtitle, titleList } = props.type === 'suggestion' ? props : { subtitle: '', titleList: [] };
        return (
          <>
            <LottieView
              source={require('../../../assets/animations/default.json')}
              autoPlay
              loop
              style={styles.icon}
              resizeMode="contain"
            />

            <View style={styles.textContainer}>
              <Text style={[styles.subtitle, { color: theme.mediumTextColor }]}>{subtitle}</Text>
              <View style={styles.titleContainer}>
                <Animated.View
                  style={[
                    styles.titleWrapper,
                    { transform: [{ translateY: slideAnim }] }
                  ]}
                >
                  <Text
                    style={[styles.title, { color: theme.listColor }]}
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
    maxWidth: xmCarUIFix(800),
    paddingLeft: xmCarUIHSpace(40),
    paddingRight: xmCarUIHSpace(70)
  },

  iconWaveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  icon: {
    width: xmCarUIIcon(140),
    height: xmCarUIIcon(140),
  },
  iconTwo: {
    width: xmCarUIIcon(120),
    height: xmCarUIIcon(120),
  },
  textContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    height: xmCarUIFix(91),
    width: xmCarUIIcon(280)
  },
  listeningBox: {
    maxWidth: xmCarUIFix(800),
    height: xmCarUIFix(140),
    justifyContent: 'center',
    paddingRight: xmCarUIHSpace(70)
  },
  replyingText: {
    maxWidth: xmCarUIFix(380)
  },
  maxText: {
    maxWidth: xmCarUIFix(576),
    marginLeft: xmCarUIHSpace(140),
    overflow: 'hidden',
    textAlign: 'right'
  },
  iconListening: {
    position: 'absolute',
    zIndex: 1
  },
  text: {
    fontSize: xmCarUIFont(36),
    fontWeight: '500',
  },

  subtitle: {
    fontSize: xmCarUIShortFont(24),
  },

  titleContainer: {
    height: xmCarUIFix(50),
    overflow: 'hidden',
    justifyContent: 'center',
    flex: 1,
  },

  title: {
    fontSize: xmCarUIShortFont(24),
    fontWeight: 'bold',
    lineHeight: xmCarUIFix(28),
    flexWrap: 'wrap',
  },
  titleWrapper: {
    width: '100%',
    justifyContent: 'center',
  },
});

export default React.memo(ChatComponent); 