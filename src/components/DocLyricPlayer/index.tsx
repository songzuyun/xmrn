import React, { useCallback, useContext, useEffect, useRef, useState, ForwardRefRenderFunction } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Animated,
  Dimensions,
  FlatList,
  useWindowDimensions,
  Easing,
  ScrollView
} from 'react-native';
import { ThemeContext } from '../../context/themeContext';
import PlayStatusContext from '../../context/playStatusContext';
import { usePlayProgress } from '../../context/playProgressContext';
import GlobalText from '../GlobalText';
import { xmCarUIFont, xmCarUIHSpace, xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import { useNavigation } from '@react-navigation/native';

// 歌词片段接口，与现有LyricPlayerAdvanced保持一致
interface WordPiece {
  word: string;      // 单词文本
  start: number;     // 开始时间（毫秒）
  end: number;       // 结束时间（毫秒）
}

interface LyricSegment {
  start: number;     // 片段起始时间点（毫秒）
  end: number;       // 片段结束时间点（毫秒）
  text: string;      // 片段文本
  wordPieces: WordPiece[]; // 单词片段数组
}

type LyricsData = LyricSegment[];

interface DocLyricPlayerProps {
  lyricsData: LyricsData;
  style?: any;
  onFullScreenChanged?: (isFullScreen: boolean) => void;
  docType?: string;
  albumId?: number;
  trackId?: number;
  docfullscreen?: boolean;
  onDocFullscreenToggle?: () => void;
  lineHeight?: number;
  textColors?: {
    active?: string;      // 当前播放行的颜色
    played?: string;      // 已播放行的颜色
    unplayed?: string;    // 未播放行的颜色
    ktvActive?: string;   // KTV效果激活颜色
    ktvInactive?: string; // KTV效果未激活颜色
  };
  isAppend?: boolean;
}

// DocLyricView组件的Props接口
interface DocLyricViewProps {
  lyricsData: LyricsData;
  currentTime: number;
  lineHeight?: number;
  activeLineHeight?: number;
  style?: any;
  onCurrentLineChange?: (data: { lrcLine: { content: string }, index: number }) => void;
  isFullScreen: boolean;
  isPlaying?: boolean;
  onScroll?: (event: any) => void;
  onPressView?: () => void;
  textColors?: {
    active?: string;      // 当前播放行的颜色
    played?: string;      // 已播放行的颜色
    unplayed?: string;    // 未播放行的颜色
    ktvActive?: string;   // KTV效果激活颜色
    ktvInactive?: string; // KTV效果未激活颜色
  };
  customLineHeight?: number;
}

// 解析后的歌词项类型
interface ParsedLyricItem {
  id: string;
  text: string;
  start: number;
  end: number;
  wordPieces: WordPiece[];
}

// 字级别高亮进度类型
interface WordHighlightInfo {
  wordIndex: number;
  progress: number; // 0-1之间的值，表示当前字的高亮进度
}

// 解析歌词数据，创建适合渲染的格式
const parseLyricsData = (lyricsData: LyricsData): ParsedLyricItem[] => {
  if (!lyricsData || lyricsData.length === 0) {
    return [];
  }

  return lyricsData.map((segment, index) => ({
    id: index.toString(),
    text: segment.text,
    start: segment.start,
    end: segment.end,
    wordPieces: segment.wordPieces || []
  }));
};

// 自定义歌词视图组件
const DocLyricView = React.forwardRef<any, DocLyricViewProps>((props, ref) => {
  const {
    lyricsData,
    currentTime,
    style, 
    onCurrentLineChange,
    isFullScreen,
    isPlaying,
    onScroll,
    onPressView,
    customLineHeight,
    textColors = {
      active: "#FFFFFF",      // 默认当前行颜色
      played: "#FFFFFF",      // 默认已播放颜色
      unplayed: "#FFFFFF99",  // 默认未播放颜色
      ktvActive: "#FFFFFF",   // 默认KTV激活颜色
      ktvInactive: "#FFFFFF99" // 默认KTV未激活颜色
    }
  } = props;
  
  const theme = useContext(ThemeContext);
  const scrollViewRef = useRef<ScrollView>(null);
  const [currentLineIndex, setCurrentLineIndex] = useState(-1);
  const [parsedLyrics, setParsedLyrics] = useState<ParsedLyricItem[]>([]);
  // const [wordHighlight, setWordHighlight] = useState<WordHighlightInfo>({ wordIndex: 0, progress: 0 });
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // 添加动画相关的状态
  const progressAnimRef = useRef<Animated.Value>(new Animated.Value(0));
  const [currentAnimatedLine, setCurrentAnimatedLine] = useState(-1);
  const navigation = useNavigation();
  const isMountedRef = useRef<boolean>(true);
  const { width, height } = useWindowDimensions();
  const isPortrait = height > width;
  
  // 获取当前字体大小和行高，使用customLineHeight或默认值
  const fontSize = isPortrait ? xmCarUIFont(40) : xmCarUIShortFont(40);
  const actualLineHeight = customLineHeight || (isPortrait ? xmCarUIFont(80) : xmCarUIShortFont(80));

  // 行位置信息
  const linePositionsRef = useRef<{[key: string]: number}>({});
  
  // 解析歌词数据
  useEffect(() => {
    setParsedLyrics(parseLyricsData(lyricsData));
  }, [lyricsData]);

  // 监听页面失去焦点事件，清除所有定时器
  useEffect(() => {
    const unsubscribeBlur = navigation.addListener('blur', () => {
      // 清除所有定时器
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      // 停止任何正在进行的动画
      if (progressAnimRef.current) {
        progressAnimRef.current.stopAnimation();
      }
    });

    return () => {
      isMountedRef.current = false;
      unsubscribeBlur();
      // 确保在组件卸载时也清除所有定时器
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [navigation]);



  // 查找当前应该高亮的行
  useEffect(() => {
    if (!parsedLyrics.length || currentTime <= 0) return;

    const timeMs = currentTime;
    let foundIndex = -1;

    // 查找当前时间对应的歌词行
    for (let i = 0; i < parsedLyrics.length; i++) {
      const line = parsedLyrics[i];
      if (timeMs >= line.start && timeMs <= line.end) {
        foundIndex = i;
        break;
      } else if (i < parsedLyrics.length - 1 &&
        timeMs > line.end &&
        timeMs < parsedLyrics[i + 1].start) {
        // 在两行之间，选择前一行
        foundIndex = i;
        break;
      } else if (i === parsedLyrics.length - 1 && timeMs > line.end) {
        // 最后一行之后
        foundIndex = i;
      }
    }

    // 当前行发生变化
    if (foundIndex !== -1 && foundIndex !== currentLineIndex) {
      setCurrentLineIndex(foundIndex);

      // 触发行变化回调
      if (onCurrentLineChange) {
        onCurrentLineChange({
          lrcLine: { content: parsedLyrics[foundIndex].text },
          index: foundIndex
        });
      }

      // 滚动到当前行
      scrollToLine(foundIndex);
    }

    // 计算字级别的高亮
  }, [currentTime, parsedLyrics, currentLineIndex, onCurrentLineChange]);

  // 计算当前字的高亮进度
  // const calculateWordHighlight = (currentTimeMs: number, currentLine: ParsedLyricItem) => {
  //   if (!currentLine.wordPieces || currentLine.wordPieces.length === 0) {
  //     // setWordHighlight({ wordIndex: 0, progress: 0 });
  //     return;
  //   }

  //   // 查找当前时间对应的字
  //   for (let i = 0; i < currentLine.wordPieces.length; i++) {
  //     const word = currentLine.wordPieces[i];
  //     if (currentTimeMs >= word.start && currentTimeMs <= word.end) {
  //       // 计算当前字内的进度
  //       const wordDuration = word.end - word.start;
  //       const wordProgress = wordDuration > 0 
  //         ? Math.min(1, (currentTimeMs - word.start) / wordDuration) 
  //         : 1;

  //       setWordHighlight({
  //         wordIndex: i,
  //         progress: wordProgress
  //       });
  //       return;
  //     } else if (currentTimeMs < word.start) {
  //       // 还未到此字
  //       if (i > 0) {
  //         setWordHighlight({
  //           wordIndex: i - 1,
  //           progress: 1
  //         });
  //       } else {
  //         setWordHighlight({
  //           wordIndex: 0,
  //           progress: 0
  //         });
  //       }
  //       return;
  //     }
  //   }

  //   // 已经播放完所有字
  //   setWordHighlight({
  //     wordIndex: currentLine.wordPieces.length - 1,
  //     progress: 1
  //   });
  // };

  // 更新KTV动画效果
  useEffect(() => {
    if (currentLineIndex < 0 || currentLineIndex >= parsedLyrics.length) return;

    const currentLine = parsedLyrics[currentLineIndex];
    if (!currentLine) return;

    const timeMs = currentTime;
    const totalDuration = currentLine.end - currentLine.start;
    const progress = totalDuration <= 0 ? 0 :
      Math.max(0, Math.min(1, (timeMs - currentLine.start) / totalDuration));

    // 如果当前行变化，重置动画
    if (currentLineIndex !== currentAnimatedLine) {
      progressAnimRef.current.setValue(progress);
      setCurrentAnimatedLine(currentLineIndex);
    }

    if (isPlaying) {
      // 如果正在播放，启动动画从当前进度到行结束
      const remainingDuration = Math.max(1, (currentLine.end - timeMs)); // 至少1毫秒

      Animated.timing(progressAnimRef.current, {
        toValue: 1,
        duration: remainingDuration,
        easing: Easing.linear,
        useNativeDriver: false, // width属性不支持原生驱动
      }).start();
    } else {
      // 如果暂停了，立即设置到当前进度
      progressAnimRef.current.setValue(progress);
    }
  }, [currentLineIndex, parsedLyrics, currentTime, isPlaying, currentAnimatedLine]);

  // 滚动到当前行
  const scrollToLine = (index: number) => {
    if (!isMountedRef.current || !scrollViewRef.current || index < 0 || index >= parsedLyrics.length) return;

    // 找到当前行的ID
    const lineId = index.toString();
    const yPosition = linePositionsRef.current[lineId] || 0;

    // 防止频繁滚动
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      if (!isMountedRef.current) return; // 确保组件仍然挂载

      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({
          y: Math.max(0, yPosition), // 向上偏移100单位，让当前行在视图中间
          animated: true
        });
      }
    }, 100);
  };

  // 当歌词数据或全屏状态变化时，确保当前行可见
  useEffect(() => {
    if (!isMountedRef.current || currentLineIndex < 0 || parsedLyrics.length <= 0) return;

    // 添加延迟确保布局完成后滚动
    const timer = setTimeout(() => {
      if (isMountedRef.current) { // 检查组件是否已卸载
        scrollToLine(currentLineIndex);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [parsedLyrics.length, isFullScreen, currentLineIndex]);

  // 当歌词数据、全屏状态或播放状态变化时，确保当前行可见
  useEffect(() => {
    if (!isMountedRef.current || currentLineIndex < 0 || parsedLyrics.length <= 0) return;

    // 添加延迟确保布局完成后滚动
    const timer = setTimeout(() => {
      if (isMountedRef.current) { // 检查组件是否已卸载
        scrollToLine(currentLineIndex);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [parsedLyrics.length, isFullScreen, currentLineIndex, isPlaying]);

  // 记录行位置
  const handleLineLayout = (id: string, event: any) => {
    const { y } = event.nativeEvent.layout;
    linePositionsRef.current[id] = y;
  };

  // 渲染文本内容
  const renderContent = () => {
    if (!parsedLyrics.length) {
      return (
        <GlobalText style={[styles.emptyText, { color: textColors.unplayed, fontSize }]}>
          暂无歌词
        </GlobalText>
      );
    }

    // 构建段落文本
    return parsedLyrics.map((line, index) => {
      const isCurrentLine = index === currentLineIndex;
      const isPlayedLine = index < currentLineIndex;

      // 文本样式
      const textStyle = {
        color: isCurrentLine ? textColors.active : 
               isPlayedLine ? textColors.played : 
               textColors.unplayed,
        opacity: 1,
        fontSize,
        fontWeight: 'normal' as const,
      };

      // KTV效果的高亮行
      if (isCurrentLine && line.wordPieces && line.wordPieces.length > 0) {
        // 创建动画宽度插值
        const animatedWidth = progressAnimRef.current.interpolate({
          inputRange: [0, 1],
          outputRange: ['0%', '100%'],
          extrapolate: 'clamp',
        });

        return (
          <View
            key={line.id}
            style={styles.paragraphContainer}
            onLayout={(event) => handleLineLayout(line.id, event)}
          >
            <View style={[styles.ktvContainer, { overflow: 'hidden' }]}>
              <View style={styles.ktvProgressContainer}>
                {/* 未播放文本 */}
                <View style={styles.ktvWordsContainer}>
                  {line.wordPieces.map((word, i) => (
                    <GlobalText
                      key={i}
                      style={[
                        styles.ktvTextBase,
                        {
                          color: textColors.ktvInactive,
                          opacity: 0.7,
                          fontSize,
                          lineHeight: actualLineHeight
                        }
                      ]}
                    >
                      {word.word || ""}
                    </GlobalText>
                  ))}
                </View>

                {/* 动画进度遮罩层 - 显示已播放部分 */}
                <Animated.View
                  style={[
                    styles.ktvProgressMask,
                    {
                      width: animatedWidth,
                    }
                  ]}
                >
                  <View style={styles.ktvWordsContainer}>
                    {line.wordPieces.map((word, i) => (
                      <GlobalText
                        key={i}
                        style={[
                          styles.ktvTextBase,
                          {
                            color: textColors.ktvActive,
                            fontSize,
                            lineHeight: actualLineHeight
                          }
                        ]}
                      >
                        {word.word || ""}
                      </GlobalText>
                    ))}
                  </View>
                </Animated.View>
              </View>
            </View>
          </View>
        );
      }

      // 普通文本行
      // 处理包含\n换行符的文本
      if (line.text.includes('\n')) {
        // 将包含换行符的文本拆分成多个GlobalText
        const textParts = line.text.split('\n');
        return (
          <View
            key={line.id}
            onLayout={(event) => handleLineLayout(line.id, event)}
          >
            {textParts.map((textPart, partIndex) => (
              <GlobalText
                key={`${line.id}-${partIndex}`}
                style={[styles.paragraphText, textStyle, { lineHeight: actualLineHeight }]}
              >
                {textPart}
              </GlobalText>
            ))}
          </View>
        );
      }

      // 无换行符的文本，保持原样
      return (
        <GlobalText
          key={line.id}
          style={[styles.paragraphText, textStyle, { lineHeight: actualLineHeight }]}
          onLayout={(event) => handleLineLayout(line.id, event)}
        >
          {line.text}
        </GlobalText>
      );
    });
  };

  // 暴露给父组件的方法
  React.useImperativeHandle(ref, () => ({
    scrollToCurrentLine: () => {
      scrollToLine(currentLineIndex);
    }
  }));

  return (
    <TouchableOpacity
      activeOpacity={1}
      style={[styles.container, style]}
      onPress={onPressView}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollViewStyle}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        scrollEnabled={false}
      >
        <View style={styles.textFlowContainer}>
          {renderContent()}
        </View>
      </ScrollView>
    </TouchableOpacity>
  );
});

// AI 电台模拟生成随机歌词生成工具函数
const generateRandomLyric = (startTime: number): LyricSegment => {
  // 随机生成2-5个词
  const wordCount = Math.floor(Math.random() * 4) + 2;
  const words = [];
  const totalDuration = 3000; // 每句歌词持续3秒
  const wordDuration = totalDuration / wordCount;
  let text = '';

  // 随机词语库
  const wordBank = [
    ['今天晚上真美好啊', '明天早上要加油哦', '昨天下午去散步了', '永远不变的誓言说', '此时此刻想着你呢', '每分每秒都想念你'],
    ['快乐幸福的生活吧', '幸福美满的小家庭', '美好时光总是短暂', '温暖如春的微风吹', '甜蜜温馨的小日子', '开怀大笑乐开怀了'],
    ['生活美好要珍惜呀', '时光飞逝不等人啊', '岁月如歌慢慢唱着', '季节更迭在变换中', '日月轮转不停息啊', '四季轮回又一年了'],
    ['微笑如花绽放着呢', '欢笑声声传四方了', '开心快乐每一天哦', '愉快无比好心情呀', '欣喜若狂手舞足蹈', '喜悦洋溢在心头上'],
    ['阳光明媚照大地啊', '月光皎洁映窗前了', '星光璀璨满天际呢', '晨光熹微渐升起了', '夕阳西下染晚霞了', '彩霞满天好美丽啊'],
    ['春暖花开好时节啊', '夏日炎炎好消暑啊', '秋高气爽好惬意呢', '冬雪纷飞好浪漫啊', '山清水秀好风光呢', '鸟语花香好惬意啊']
  ];

  // 生成词语和时间戳
  for (let i = 0; i < wordCount; i++) {
    // 随机选择词语
    const randomCategory = wordBank[Math.floor(Math.random() * wordBank.length)];
    const word = randomCategory[Math.floor(Math.random() * randomCategory.length)];
    
    const wordStart = startTime + (i * wordDuration);
    const wordEnd = wordStart + wordDuration;
    
    words.push({
      word: word,
      start: wordStart,
      end: wordEnd
    });
    
    text += word;
  }

  return {
    start: startTime,
    end: startTime + totalDuration,
    text: text,
    wordPieces: words
  };
};

const DocLyricPlayer: React.FC<DocLyricPlayerProps> = ({
  lyricsData = [],
  style,
  onFullScreenChanged,
  docType = 'AI文稿',
  albumId = 0,
  trackId = 0,
  docfullscreen = false,
  onDocFullscreenToggle,
  lineHeight,
  textColors,
  isAppend = false,
}) => {
  const theme = useContext(ThemeContext);
  const playStatus = useContext(PlayStatusContext);
  const { width, height } = useWindowDimensions();
  const { currentTime } = usePlayProgress();
  const lyricRef = useRef<any>(null);
  const isPlaying = playStatus.isPlaying;
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(-1);
  const lastLyricShowTime = useRef<number>(0);
  const docOffsetRef = useRef<number>(0);
  const lastDocOffsetRef = useRef<number>(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isPortrait = height > width;
  const navigation = useNavigation();
  const isMountedRef = useRef<boolean>(true);

  const [lyricsDataRef, setLyricsDataRef] = useState<LyricsData>(isAppend ? [] : lyricsData);
  const lastGeneratedTimeRef = useRef<number>(0);
  const maxLyricLines = 20; // 最大保留的歌词行数

  // 生成和更新歌词
  useEffect(() => {
    if (!isPlaying) return;
    if (!isAppend) return;
    

    // 初始化第一条歌词
    if (lyricsDataRef.length === 0) {
      const initialLyric = generateRandomLyric(0);
      setLyricsDataRef([initialLyric]);
      lastGeneratedTimeRef.current = initialLyric.end;
      return;
    }

    const currentTimeMs = currentTime * 1000; // 转换为毫秒
    const timeThreshold = 2000; // 提前2秒生成下一句歌词

    // 检查是否需要生成新歌词
    const lastLyric = lyricsDataRef[lyricsDataRef.length - 1];
    if (lastLyric && currentTimeMs > lastLyric.end - timeThreshold) {
      // 生成新的歌词
      const newLyric = generateRandomLyric(lastLyric.end);
      
      // 更新歌词数据，同时限制最大行数
      setLyricsDataRef(prevLyrics => {
        const updatedLyrics = [...prevLyrics, newLyric];
        // 如果超过最大行数，移除最早的歌词
        return updatedLyrics.length > maxLyricLines 
          ? updatedLyrics.slice(-maxLyricLines) 
          : updatedLyrics;
      });
      
      lastGeneratedTimeRef.current = newLyric.end;
    }
  }, [currentTime, isPlaying, lyricsDataRef]);

  // 根据当前屏幕方向获取动态样式
  const dynamicStyles = getDynamicStyles(isPortrait);

  // 监听页面失去焦点事件，清除所有定时器
  useEffect(() => {
    const unsubscribeBlur = navigation.addListener('blur', () => {
      // 清除所有定时器
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = null;
      }

      // 停止任何正在进行的动画
      scaleAnim.stopAnimation();
      opacityAnim.stopAnimation();
    });

    return () => {
      isMountedRef.current = false;
      unsubscribeBlur();
      // 确保在组件卸载时也清除所有定时器
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = null;
      }
    };
  }, [navigation, scaleAnim, opacityAnim]);

  // 当播放状态改变时，可能需要更新歌词位置
  useEffect(() => {
    if (!isMountedRef.current) return;

    if (isPlaying && lyricRef.current) {
      try {
        lyricRef.current.scrollToCurrentLine();
      } catch (error) {
        console.error('播放状态改变滚动失败:', error);
      }
    }
  }, [isPlaying]);

  // 当播放状态改变或播放进度更新时，确保歌词滚动到当前行
  useEffect(() => {
    if (!isMountedRef.current || !lyricRef.current || isUserScrolling) return;

    // 正在播放且用户不在滚动时自动滚动到当前行
    if (isPlaying) {
      try {
        lyricRef.current.scrollToCurrentLine();
      } catch (error) {
        console.error('播放进度更新滚动失败:', error);
      }
    }
    // 当全屏状态变化时也需要重新滚动到当前行
    else if (currentLyricIndex >= 0) {
      const timer = setTimeout(() => {
        if (!isMountedRef.current || isUserScrolling) return;

        try {
          if (lyricRef.current) {
            lyricRef.current.scrollToCurrentLine();
          }
        } catch (error) {
          console.error('播放状态变化滚动失败:', error);
        }
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [isPlaying, isFullScreen, currentTime, currentLyricIndex, isUserScrolling]);

  // 滚动时记录偏移量
  const handleScroll = useCallback((event: { nativeEvent: { contentOffset: { y: number } } }) => {
    if (!isMountedRef.current) return;

    const offsetY = event.nativeEvent.contentOffset.y;
    docOffsetRef.current = Math.abs(offsetY);

    if (!isUserScrolling) {
      setIsUserScrolling(true);

      // 清除之前的超时
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      // 设置新的超时，滚动结束后记录方向和发送事件
      scrollTimeoutRef.current = setTimeout(() => {
        if (!isMountedRef.current) return;

        const direction = lastDocOffsetRef.current < docOffsetRef.current ? "上" : "下";
        traceDocScroll(direction);
        lastDocOffsetRef.current = docOffsetRef.current;
        setIsUserScrolling(false);

        // 用户停止滚动后，恢复自动滚动到当前歌词行
        if (isPlaying && lyricRef.current && currentLyricIndex >= 0) {
          const timer = setTimeout(() => {
            if (!isMountedRef.current) return;

            try {
              if (lyricRef.current) {
                lyricRef.current.scrollToCurrentLine();
              }
            } catch (error) {
              console.error('停止滚动后恢复滚动失败:', error);
            }
          }, 1000); // 等待1秒后恢复自动滚动

          // 这里不需要清除定时器，因为它是一次性的
        }
      }, 200);
    }
  }, [isUserScrolling, isPlaying, currentLyricIndex]);

  // 上报文稿滚动事件
  const traceDocScroll = (direction: string) => {
    try {
      console.log('触发事件: 文稿滚动', {
        direction,
        topLeftPosition: `0, ${docOffsetRef.current}`,
        lowerRightPosition: `${width}, ${height + docOffsetRef.current}`
      });
    } catch (e) {
      console.error('滚动事件上报失败', e);
    }
  };

  // 记录曝光时长
  const traceShowDuration = () => {
    if (lastLyricShowTime.current === 0) return;

    const duration = Date.now() - lastLyricShowTime.current;
    if (duration <= 0) return;

    try {
      console.log('触发事件: 文稿曝光时长', {
        currAlbumId: albumId,
        currTrackId: trackId,
        status: isFullScreen ? "全屏" : "半屏",
        subType: docType,
        duration: Math.round(duration / 1000)
      });
    } catch (e) {
      console.error('曝光时长上报失败', e);
    }

    // 重置曝光开始时间
    lastLyricShowTime.current = Date.now();
  };

  // 歌词行切换回调
  const onCurrentLineChange = useCallback(({ lrcLine, index }) => {
    setCurrentLyricIndex(index);
  }, []);

  // 组件显示时记录开始时间
  useEffect(() => {
    lastLyricShowTime.current = Date.now();

    return () => {
      // 组件卸载时上报曝光时长
      traceShowDuration();
    };
  }, []);

  // 处理DocLyricView的点击事件
  const handlePressView = useCallback(() => {
    if (onDocFullscreenToggle) {
      onDocFullscreenToggle();
    }
  }, [onDocFullscreenToggle]);

  return (
    <Animated.View
      style={[
        styles.container,
        style,
        isFullScreen ? [styles.fullScreenContainer, dynamicStyles.fullScreenContainer] : [styles.halfScreenContainer, dynamicStyles.halfScreenContainer],
        { transform: [{ scale: scaleAnim }], opacity: opacityAnim }
      ]}
    >
      <DocLyricView
        ref={lyricRef}
        lyricsData={lyricsDataRef}
        currentTime={currentTime * 1000} // 将秒转为毫秒
        onCurrentLineChange={onCurrentLineChange}
        isFullScreen={isFullScreen}
        isPlaying={isPlaying}
        style={styles.lyricViewContainer}
        onScroll={handleScroll}
        onPressView={handlePressView}
        customLineHeight={lineHeight}
        textColors={textColors}
      />
    </Animated.View>
  );
};

// 定义样式
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  halfScreenContainer: {
    height: 150,  // 这会在运行时被动态计算的值覆盖
  },
  fullScreenContainer: {
    height: 400,  // 这会在运行时被动态计算的值覆盖
  },
  scrollViewStyle: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: 'column', // 确保项目垂直排列
    alignItems: 'flex-start', // 左对齐
  },
  lyricViewContainer: {
    flex: 1,
  },
  textFlowContainer: {
    flexDirection: 'row', // 水平排列
    flexWrap: 'wrap', // 允许内容换行
    alignItems: 'flex-start', // 顶部对齐
    width: '100%', // 占满整行宽度
  },
  paragraphContainer: {
    backgroundColor: 'transparent', // 使背景透明
  },
  paragraphText: {
    textAlign: 'left', // 文本左对齐
    textAlignVertical: 'center', // 确保文本垂直居中
    includeFontPadding: false, // 移除字体内边距，使垂直对齐更精确
  },
  emptyText: {
    textAlign: 'center',
  },
  ktvContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start', // 左对齐
    alignItems: 'center', // 顶部对齐
    marginVertical: 0, // 移除垂直外边距
    position: 'relative',
    width: '100%',
  },
  ktvProgressContainer: {
    position: 'relative',
    flexDirection: 'row',
  },
  ktvProgressMask: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  ktvWordsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ktvTextBase: {
    textAlign: 'left', // 左对齐与普通文本保持一致
    textAlignVertical: 'center', // 确保文本垂直居中
    includeFontPadding: false, // 移除字体内边距，使垂直对齐更精确
  }
});

// 根据屏幕方向获取动态样式
const getDynamicStyles = (isPortrait: boolean) => {
  return {
    halfScreenContainer: {
      height: isPortrait ? xmCarUIShortSpace(150) : 150,
    },
    fullScreenContainer: {
      height: isPortrait ? xmCarUIShortSpace(400) : 400,
    },
  };
};

export default DocLyricPlayer; 