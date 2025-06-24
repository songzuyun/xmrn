import React, { useEffect, useRef, useState, useCallback, useContext } from 'react';
import { View, StyleSheet, NativeModules } from 'react-native';
import { xmCarUIShortSpace, xmCarUIEle, xmCarUIShortFont } from '../../utils/bigScreen';
import CryptoJS from 'crypto-js';
import DocLyricPlayer, { LyricsSegment } from '../DocLyricPlayer';
import { useMediaMetadata } from '../../context/MediaMetadataContext';
import { useMediaPlaybackStatus } from '../../context/MediaPlaybackStatusContext';
import requestAIDoc from '../../services/requestAIDoc';
import { AIDocResult, LyricsData } from '../PlayerControls/CoverContainer';
import DarkModeContext from '../../context/darkModeContext';

interface AIDocLyricPlayerProps {
  style?: any;
}

// 在线电台TTS接口定义
interface OnlineTTS {
  ai_radio_track_id: string;
  tts_id: string;
  tts_text: string;
  tts_duration: number;
  tts_segment_duration: number;
}

/**
 * AIDocLyricPlayer - AI文稿歌词播放器组件
 * 负责获取、解密和显示AI文稿内容
 */
const AIDocLyricPlayer: React.FC<AIDocLyricPlayerProps> = ({ style }) => {
  const { metadata } = useMediaMetadata();
  const { status } = useMediaPlaybackStatus();
  const [lyricsDatas, setLyricsDatas] = useState<LyricsSegment[]>([]);
  const isMounted = useRef(true);
  const isDarkMode = useContext(DarkModeContext);

  // 使用一个状态来保存解析后的文档数据
  const [docData, setDocData] = useState<{
    trackId: string | null;
    hasDocument: boolean;
    lyricsData: LyricsData;
  }>({ trackId: null, hasDocument: false, lyricsData: [] });

  // 是否正在播放TTS
  const isPlayingTTSRef = useRef(true);
  // 播放回调的tts文本会多次回调，需要去重，这里用来缓存是否已经下发过的tts
  const ttsTextRef = useRef('');
  // 缓存整合的在线tts文本
  const onlineTTSArrayRef = useRef<OnlineTTS[]>([]);


  //切换声音之后，需要清空歌词数据
  useEffect(() => {
    console.log('切换声音之后，需要清空歌词数据');
    setLyricsDatas([]);
  }, [metadata?.album_bundle?.ai_radio_track_id]);


  // 判断当前是否是TTS 播放完成
  useEffect(() => {
    console.log('playbackstatus', status);
    // 播放AI电台，当前是否是TTS 
    if (status.position >= metadata?.album_bundle?.tts_duration) {
      // tts 播放完成，此时是音频在播放
      isPlayingTTSRef.current = false;
    } else {
      // 此时是TTS 在播放
      isPlayingTTSRef.current = true;
    }
  }, [status.position]);

  /**
   * 拼接AI字幕
   * @param ttsText TTS文本
   * @param startTime 开始时间
   * @param ttsDuration TTS持续时间
   * @returns 歌词段落
   */
  const concatAiSubtitle = useCallback((ttsText: string, startTime: number, endTime: number): LyricsSegment => {
    // 确保文本和时长存在, 去重
    if (!ttsText || !endTime) {
      console.log('ttsText-concatAiSubtitle', ttsText, endTime);
      return {
        start: 0,
        end: 0,
        text: '',
        wordPieces: []
      };
    }

    // 计算每个字符的持续时间
    const word_count = ttsText.length;
    const duration_per_word = Number(((endTime - startTime) / word_count).toFixed(3));

    // 构建每个字符的时间信息
    const word_pieces = ttsText.split('').map((word, index) => ({
      word,
      start: index * duration_per_word,
      end: (index + 1) * duration_per_word
    }));

    // 构建完整的歌词段落
    const lyrics_segments: LyricsSegment = {
      start: startTime,
      end: endTime,
      text: ttsText,
      wordPieces: word_pieces
    };

    console.log('lyrics_segments', lyrics_segments);
    return lyrics_segments;
  }, [metadata?.album_bundle]);

  // 使用 useEffect 监听 metadata 变化, 构建TTS 的文稿
  useEffect(() => {

    if (metadata?.album_bundle?.tts_text) {
      if (metadata?.album_bundle?.tts_id === 'offline') {
        // 离线电台
        console.log('tag-tts', '离线电台');
        // step1: 编辑离线电台的TTS文本       //直接显示一整段， 歌词的控件有问题，不会换行
        const ttsTextArray = metadata?.album_bundle?.tts_text.split('，');

        if (metadata?.album_bundle?.tts_duration === 0) {
          console.log('tag-tts:(offline)', 'tts_duration为0，不处理');
          // NativeModules.Log.log('tag-tts:(offline)', 'tts_duration为0，不处理');
          return;
        } else {
          console.log('tag-tts:(offline)', 'tts_duration :', metadata?.album_bundle?.tts_duration);
        }

        if (ttsTextRef.current === metadata?.album_bundle?.tts_text) {
          console.log('tag-tts:(offline)',  'tts_text 相同，不处理');
          return;
        }
        ttsTextRef.current = metadata?.album_bundle?.tts_text;

        //每个字的时间长度
        const duration_per_word = Number((metadata?.album_bundle?.tts_duration / metadata?.album_bundle?.tts_text.length).toFixed(3));
        // console.log('tag-tts:(offline)', "总时长", metadata?.album_bundle?.tts_duration);
        // console.log('tag-tts:(offline)', "总字数", metadata?.album_bundle?.tts_text.length);
        // console.log('tag-tts:(offline)', "每个字的时长", duration_per_word);

        let start = 0;
        let end = 0;
        ttsTextArray.forEach((item: string, index: number) => {
          end = start + ttsTextArray[index].length * duration_per_word;
          const lyricsSegment = concatAiSubtitle(item, start, end);
          start = end;
          console.log('tag-tts:(offline)', lyricsSegment);
          if (lyricsSegment.text === '') {
            return;
          }
          setLyricsDatas(prev => {
            return [...prev, lyricsSegment];
          });
        });

        //直接显示一整段， 歌词的控件有问题，不会换行
        // const lyricsSegment = concatAiSubtitle(metadata?.album_bundle?.tts_text, 0, metadata?.album_bundle?.tts_duration);
        // console.log('offline-lyricsSegment', lyricsSegment);
        // if (lyricsSegment.text === '') {
        //   return;
        // }
        // setLyricsDatas([lyricsSegment]);
        // step2: todo 编辑离线电台的音频文本
      } else {
        // 在线电台
        console.log('tag-tts', '在线电台');

        if (onlineTTSArrayRef.current.length !== 0 && metadata?.album_bundle?.ai_radio_track_id !== onlineTTSArrayRef.current[0].ai_radio_track_id) {
          onlineTTSArrayRef.current = [];
          setLyricsDatas([]);
        }

        // step1: 判断是否已经包含在线电台的TTS文本
        const isContains = onlineTTSArrayRef.current.find((item) => {
          return (item.tts_id === metadata?.album_bundle?.tts_id)
        });

        if (isContains || metadata?.album_bundle?.tts_segment_duration === 0) {
          return;
        }

        // step2: 如果不存在就添加到在线电台的TTS文本
        const onlineTTS: OnlineTTS = {
          ai_radio_track_id: metadata?.album_bundle?.ai_radio_track_id,
          tts_id: metadata?.album_bundle?.tts_id,
          tts_text: metadata?.album_bundle?.tts_text,
          tts_duration: metadata?.album_bundle?.tts_duration,
          tts_segment_duration: metadata?.album_bundle?.tts_segment_duration
        };
        onlineTTSArrayRef.current.push(onlineTTS);

        let startTime = 0;
        if (lyricsDatas.length > 0) {
          const lastIndex = lyricsDatas.length - 1;
          const lastLyricsData = lyricsDatas[lastIndex];
          startTime = lastLyricsData.end;
        }

        // step3: 编辑在线电台的TTS文本
        const lyricsSegment = concatAiSubtitle(onlineTTS.tts_text, startTime, startTime + onlineTTS.tts_segment_duration);

        console.log('online-lyricsSegment', lyricsSegment, lyricsDatas);
        if (lyricsSegment.text === '') {
          return;
        }
        setLyricsDatas(prev => {
          return [...prev, lyricsSegment];
        });
      }
    }
    console.log('ttsText', metadata?.album_bundle?.tts_text);
  }, [metadata?.album_bundle]);


  /********************* 上边是TTS 文稿处理， 下边是声音文稿处理 ********************* */

  /**
     * 获取文档内容的函数
     */
  const fetchDocContent = async (url: string): Promise<string> => {
    try {
      // 使用fetch获取URL内容
      const response = await fetch(url);
      const text = await response.text();
      console.log('获取到的文本数据长度:', text.length);
      return text;
    } catch (error) {
      console.error('获取文档内容失败:', error);
      return '';
    }
  };

  /**
   * 解密DES加密的内容
   */
  const decryptDES = (data: string, keyBase64: string): string => {
    try {
      console.log('开始解密，密钥:', keyBase64);

      // 生成密钥
      const key = CryptoJS.enc.Base64.parse(keyBase64);

      // 将输入数据当作16进制字符串处理
      const ciphertext = CryptoJS.enc.Hex.parse(data);

      // 解密
      const decrypted = CryptoJS.DES.decrypt(
        { ciphertext: ciphertext } as CryptoJS.lib.CipherParams,
        key,
        {
          mode: CryptoJS.mode.ECB,
          padding: CryptoJS.pad.Pkcs7
        }
      );

      // 转为UTF8字符串
      const result = decrypted.toString(CryptoJS.enc.Utf8);

      if (result && result.length > 0) {
        console.log('解密成功，内容长度:', result.length);
        return result;
      } else {
        console.log('解密结果为空');
        return '解密结果为空文本';
      }
    } catch (error) {
      console.error('DES解密处理失败:', error);
      return `解密失败: ${error instanceof Error ? error.message : '未知错误'}`;
    }
  };

  /**
   * 处理AI文档内容
   */
  const handleAIDoc = async (docResult: AIDocResult) => {
    if (!isMounted.current) return;

    const trackId = metadata.album_bundle.ai_radio_track_id;
    if (!trackId) return;

    // 更新是否有文档的状态
    const hasDocument = docResult.has_document;

    // 如果没有文档，直接更新状态并返回
    if (!hasDocument) {
      setDocData({
        trackId,
        hasDocument: false,
        lyricsData: []
      });
      return;
    }

    try {
      // 如果有内容直接显示
      if (docResult.content) {
        // 暂不处理纯文本内容
      }
      // 否则从URL获取内容并解密
      else if (docResult.url) {
        console.log('开始获取文档内容:', docResult.url);
        const content = await fetchDocContent(docResult.url);

        if (!isMounted.current) return;

        if (content) {
          console.log('获取到文档内容，长度:', content.length);

          // 如果需要自解密
          if (docResult.self_decrypt && docResult.key) {
            try {
              const decryptedContent = decryptDES(content, docResult.key);

              // 尝试解析为JSON
              try {
                const parsedData = JSON.parse(decryptedContent) as LyricsData;
                console.log('成功解析歌词数据，长度:', parsedData.length);
                console.log('tag_parsedData', '成功解析歌词数据', parsedData);

                if (isMounted.current) {
                  // 更新文档数据状态
                  setDocData({
                    trackId,
                    hasDocument: true,
                    lyricsData: parsedData
                  });
                }
              } catch (parseError) {
                console.error('JSON解析失败:', parseError);
              }
            } catch (error) {
              console.error('解密过程出错:', error);
            }
          }
        }
      }
    } catch (error) {
      console.error('处理AI文档失败:', error);
    }
  };

  // 获取歌词内容
  useEffect(() => {
    isMounted.current = true;

    const trackId = metadata?.album_bundle?.ai_radio_track_id;

    if (trackId) {
      // 如果已经有这个trackId的数据，直接使用
      if (docData.trackId === trackId) {
        console.log('使用已缓存的文档数据, trackId:', trackId);
        return;
      }

      requestAIDoc({
        track_id: Number(trackId)
      }).then((result: any) => {
        if (!isMounted.current) return;

        console.log('AI文档返回结果:', result);

        let docResult: AIDocResult | null = null;

        if (typeof result === 'string') {
          try {
            docResult = JSON.parse(result) as AIDocResult;
          } catch (e) {
            console.log('结果不是JSON格式:', e);
          }
        } else if (result) {
          docResult = result as AIDocResult;
        }

        if (docResult) {
          console.log('AI文档解析结果:', {
            track_id: docResult.track_id,
            has_document: docResult.has_document,
            has_caption: docResult.has_caption,
            key: docResult.key
          });

          handleAIDoc(docResult);
        }
      }).catch((error: Error) => {
        if (isMounted.current) {
          console.error('获取AI文档失败:', error);
        }
      });
    }

    return () => {
      isMounted.current = false;
    };
  }, [metadata.album_bundle.ai_radio_track_id, docData.trackId]);

    // 播放完tts 后，需要更新歌词数据
    useEffect(() => {
      console.log('isPlayingTTSRef', isPlayingTTSRef);
      if (!isPlayingTTSRef.current) {
        ttsTextRef.current = '';
        onlineTTSArrayRef.current = [];

        setLyricsDatas(docData.lyricsData);
      } else {
        console.log('ttsTextRef', ttsTextRef.current);
      }
    }, [isPlayingTTSRef.current, docData]);

  return (
    <DocLyricPlayer
      style={[styles.docFullscreenLyricsContainer, style]}
      currentTime={isPlayingTTSRef.current ? status.position : status.position - metadata?.album_bundle?.tts_duration}
      textColors={{
        active: isDarkMode ? '#FFFFFF' : '#000000',      // 作为当前行颜色
        played: isDarkMode ? '#FFFFFF' : '#000000',     // 作为已播放颜色
        unplayed: isDarkMode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(77, 44, 44, 0.3)',  // 半透明灰色作为未播放颜色
        ktvActive: isDarkMode ? '#FFFFFF' : '#000000',   // 红色作为KTV激活颜色
        ktvInactive: isDarkMode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(77, 44, 44, 0.3)' // 半透明黑色作为KTV未激活颜色
      }}
      lyricsData={lyricsDatas}
      docfullscreen={false}
      lineHeight={xmCarUIShortFont(60)}
      onDocFullscreenToggle={() => { }}
    />
  );
};

const styles = StyleSheet.create({
  docFullscreenLyricsContainer: {
    flex: 1,
    width: '78%',
    marginTop: xmCarUIEle(20),
    marginHorizontal: xmCarUIEle(148),
  }
});

export default AIDocLyricPlayer;
