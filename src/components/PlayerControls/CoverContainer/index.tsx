import React, { useContext, useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Image, NativeModules, useWindowDimensions, ViewStyle, ImageStyle, TextStyle } from 'react-native';
import { xmCarUIEle, xmCarUIShortFont, xmCarUIShortSpace } from '../../../utils/bigScreen';
import { FastImage, BetterImage, Touch } from '@xmly/rn-components';
import PlayStatusContext from '../../../context/playStatusContext';
import PlayerPageInfoContext from '../../../context/playerPageInfoContext';
import useApp from '../../../hooks/useApp';
import GlobalText from '../../GlobalText';
import icon_subscribe from '../../../appImages/icon_subscribe';
import player_cover_mask from '../../../appImages/player_cover_mask';
import useRNImage from '../../../hooks/useRNImage';
import { ThemeContext } from '../../../context/themeContext';
import DocLyricPlayer from '../../DocLyricPlayer';
import requestAIDoc from '../../../services/requestAIDoc';
import CryptoJS from 'crypto-js';
import { useAISubtitle } from '../../../context/AISubtitleContext';
import { useNavigation } from '@react-navigation/native';
import NativeRNAudioPlayer from '../../../specs/NativeRNAudioPlayer';
import NativePage from '../../../specs/NativePage';
import { RootNavigationProps } from '../../../routes/type';

// AI文档返回结果接口
interface AIDocResult {
  track_id: number;
  has_document: boolean;
  has_caption: boolean;
  content: string | null;
  key: string;
  url: string;
  self_decrypt: boolean;
}

// 定义单词片段接口
interface WordPiece {
  word: string;      // 单词文本
  start: number;     // 开始时间（毫秒）
  end: number;       // 结束时间（毫秒）
}

// 定义歌词片段接口
interface LyricSegment {
  start: number;     // 片段起始时间点（毫秒）
  end: number;       // 片段结束时间点（毫秒）
  text: string;      // 片段文本
  wordPieces: WordPiece[]; // 单词片段数组
}

// 定义整体歌词数据结构
type LyricsData = LyricSegment[];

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

// 添加Props接口
interface CoverContainerProps {
  docfullscreen?: boolean;
  onDocFullscreenToggle?: () => void;
}

const CoverContainer: React.FC<CoverContainerProps> = ({ 
  docfullscreen = false, 
  onDocFullscreenToggle 
}) => {
  const playStatus = useContext(PlayStatusContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const { isDarkMode, userInfo } = useApp();
  const { width, height } = useWindowDimensions();
  const theme = useContext(ThemeContext);
  const { default_album_cover: defaultSource } = useRNImage();
  // 添加歌词数据状态
  const [lyricsData, setLyricsData] = useState<LyricsData>([]);
  const isMounted = useRef(true);
  // 添加一个key状态，用于强制重新渲染
  const [renderKey, setRenderKey] = useState(0);
  // 使用AI字幕上下文
  const { isEnabled: isAISubtitleEnabled } = useAISubtitle();
  // 使用一个状态来保存解析后的文档数据
  const [docData, setDocData] = useState<{
    trackId: string | null; 
    hasDocument: boolean;
    lyricsData: LyricsData;
  }>({ trackId: null, hasDocument: false, lyricsData: [] });
  const navigation = useNavigation<RootNavigationProps>()
  const isLandscape = useMemo(() => width > height, [width, height]);
  console.log('isLandscape', isLandscape)
  console.log('width', width)
  console.log('height', height)
  const { title, cover, albumTitle, isSubscribe, aid, trackId } = useMemo(() => ({
    title: playStatus.mediaInfo?.title || '',
    cover: playStatus.mediaInfo?.cover,
    albumTitle: pageInfo.albumTitle || '',
    isSubscribe: pageInfo.isSubscribe || false,
    aid: playStatus.mediaInfo?.album_id || '',
    trackId: playStatus.mediaInfo?.track_id || ''
  }), [playStatus.mediaInfo, pageInfo.albumTitle, pageInfo.isSubscribe]);

  const displayAlbumTitle = useMemo(() => {
    return albumTitle || '';
  }, [albumTitle]);
  
  // 添加专辑点击事件处理函数
  const handleAlbumTitlePress = useCallback(() => {
    // if (aid && displayAlbumTitle) {
    //   NativeModules.Page.start(`tingcar://open?msg_type=album&album_id=${aid}&title=${encodeURIComponent(displayAlbumTitle)}`);
    // }
    navigation.navigate('AlbumDetailPage', {
      title: displayAlbumTitle,
      albumId: aid,
  })
  }, [aid, displayAlbumTitle]);
  
  // 监听trackId变化，重置docData
  useEffect(() => {
    const currentTrackId = playStatus.mediaInfo?.track_id;
    if (currentTrackId && currentTrackId !== docData.trackId) {
      // 重置文档数据
      setDocData({ trackId: null, hasDocument: false, lyricsData: [] });
    }
  }, [playStatus.mediaInfo?.track_id]);

  // 获取歌词内容
  useEffect(() => {
    isMounted.current = true;
    
    // 如果不使用AI文稿功能，直接退出
    if (!isAISubtitleEnabled) {
      console.log('AI文稿功能已关闭，跳过请求');
      return;
    }
    
    const trackId = playStatus.mediaInfo?.track_id;
    
    if (trackId) {
      // 如果已经有这个trackId的数据，直接使用
      if (docData.trackId === trackId) {
        console.log('使用已缓存的文档数据，trackId:', trackId);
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
  }, [playStatus.mediaInfo?.track_id, isAISubtitleEnabled, docData.trackId]);
  
  // 处理AI文档内容
  const handleAIDoc = async (docResult: AIDocResult) => {
    if (!isMounted.current) return;
    
    const trackId = playStatus.mediaInfo?.track_id;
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
            } catch(error) {
              console.error('解密过程出错:', error);
            }
          }
        }
      }
    } catch(error) {
      console.error('处理AI文档失败:', error);
    }
  };

  // Check if user is logged in using detailInfo.isLogin
  const isLoggedIn = useMemo(() => !!userInfo.detailInfo?.isLogin, [userInfo.detailInfo?.isLogin]);

  const handleSubscribe = useCallback(() => {
    if (!isLoggedIn) {
      // Navigate to login page
      NativePage.start(`tingcar://open?msg_type=login`);
    } else {
      // Call subscribe function
      NativeRNAudioPlayer.subscribe();
    }
  }, [isLoggedIn]);

  const [imgLoaded, setImgLoaded] = useState(false);

  // cover变化时重置imgLoaded
  useEffect(() => {
    setImgLoaded(false);
    const timer = setTimeout(() => {
      setImgLoaded(true);
    }, 200);
    return () => clearTimeout(timer);
  }, [cover]);

  // 监听docfullscreen变化，强制更新样式
  useEffect(() => {
    console.log('docfullscreen changed:', docfullscreen);
    // 强制组件重新渲染，确保cover尺寸更新
    setRenderKey(prev => prev + 1);
  }, [docfullscreen]);

  const dynamicStyles = useMemo(() => {
    console.log('重新计算样式，docfullscreen:', docfullscreen);
    return {
    coverContainer: isLandscape ? {
      // flex: 1,
      justifyContent: 'flex-start' as const,
      alignItems: 'center' as const,
      flexDirection: 'column' as const,
      height: xmCarUIShortSpace(392),
    } : {
      height: xmCarUIEle(800),
      marginTop: xmCarUIEle(78),
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
    } as ViewStyle,
    coverWrapperPortrait: {
        alignItems: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        marginBottom: xmCarUIEle(40),
    } as ViewStyle,
    // 在全屏文档模式下，封面尺寸缩小一半
    cover: {
        borderRadius: xmCarUIEle(6),
        width: isLandscape 
          ? (docfullscreen ? xmCarUIShortSpace(180) : xmCarUIShortSpace(360)) 
          : (docfullscreen ? xmCarUIEle(180) : xmCarUIEle(360)),
        height: isLandscape 
          ? (docfullscreen ? xmCarUIShortSpace(180) : xmCarUIShortSpace(360)) 
          : (docfullscreen ? xmCarUIEle(180) : xmCarUIEle(360)),
    } as ImageStyle,
    maskImage: {
      position: 'absolute',
      bottom: 0,
      left: isLandscape ? xmCarUIEle(-100) : xmCarUIShortSpace(-100),
      width: isLandscape ? xmCarUIEle(600) : xmCarUIShortSpace(600),
      height: isLandscape ? xmCarUIShortSpace(120) : xmCarUIEle(120),
      zIndex: 0,
    } as ImageStyle,
    titleContainer: {
      marginLeft: isLandscape ? xmCarUIEle(32) : xmCarUIShortSpace(32),
      marginTop: isLandscape ? xmCarUIShortSpace(20) : xmCarUIEle(20),
      // 在全屏文档模式下，让标题容器占满宽度
      ...(docfullscreen && isLandscape ? { width: '100%' } : {}),
    } as ViewStyle,
    title: {
      fontSize: isLandscape ? xmCarUIShortFont(40) : xmCarUIEle(40),
      lineHeight: isLandscape ? xmCarUIShortFont(48) : xmCarUIEle(48),
      textAlign: isLandscape ? 'left' : 'center',
    } as TextStyle,
    albumRow: {
      marginTop: isLandscape ? xmCarUIShortSpace(16) : xmCarUIEle(16),
      height: isLandscape ? xmCarUIShortSpace(42) : xmCarUIEle(42),
    } as ViewStyle,
    lyricsContainer: {
      marginTop: isLandscape ? xmCarUIShortSpace(48) : xmCarUIEle(16),
      width: '100%',
      ...(docfullscreen 
        ? { flex: 1 } 
        : { height: isLandscape ? xmCarUIShortSpace(160) : 'auto' }),
    } as ViewStyle,
     albumRowPortrait: {
        marginTop: xmCarUIEle(20),
    } as ViewStyle,
    lyricsContainerPortrait: {
        marginTop: xmCarUIEle(20),
        width: '100%', 
        height: docfullscreen ? 'auto' : xmCarUIEle(288),
        ...(docfullscreen ? { flex: 1 } : {}),
    } as ViewStyle,
    albumTitle: {
      fontSize: isLandscape ? xmCarUIShortFont(28) : xmCarUIEle(28),
      marginRight: isLandscape ? xmCarUIEle(32) : xmCarUIShortSpace(32),
      lineHeight: isLandscape ? xmCarUIShortFont(42) : xmCarUIEle(42),
      height: isLandscape ? xmCarUIShortSpace(42) : xmCarUIEle(42),
    } as TextStyle,
    subscribeButton: {
      width: isLandscape ? xmCarUIEle(160) : xmCarUIShortSpace(160),
      height: isLandscape ? xmCarUIShortSpace(42) : xmCarUIEle(42),
      borderRadius: isLandscape ? xmCarUIShortSpace(42) : xmCarUIEle(42),
    } as ViewStyle,
    subscribeIcon: {
      width: isLandscape ? xmCarUIShortFont(24) : xmCarUIEle(24),
      height: isLandscape ? xmCarUIShortFont(24) : xmCarUIEle(24),
    } as ImageStyle,
    subscribeText: {
      marginLeft: isLandscape ? xmCarUIEle(8) : xmCarUIShortSpace(8),
      fontSize: isLandscape ? xmCarUIShortFont(24) : xmCarUIEle(24),
      lineHeight: isLandscape ? xmCarUIShortFont(32) : xmCarUIEle(32),
    } as TextStyle,
    coverColumn: {
      flexDirection: 'column',
      alignItems: 'center',
    },
    // 文档全屏模式下的横屏布局容器
    docFullscreenContainer: {
      flexDirection: 'column' as const,
      width: '100%',
      height: '100%',
    } as ViewStyle,
    // 文档全屏模式下的封面行样式
    docFullscreenCoverRow: {
      flexDirection: 'row' as const,
      width: '100%',
      padding: xmCarUIShortSpace(16),
    } as ViewStyle,
    // 文档全屏模式下的歌词容器样式
    docFullscreenLyricsContainer: {
      flex: 1,
      width: '100%',
    } as ViewStyle,
  };
}, [isLandscape, docfullscreen]);

  // 添加日志来调试
  useEffect(() => {
    if (!isLandscape && !docfullscreen) {
      console.log('竖屏非全屏模式 - lyricsContainerPortrait:', dynamicStyles.lyricsContainerPortrait);
    }
  }, [isLandscape, docfullscreen, dynamicStyles]);

  // 替换原有的lyricsData和hasDocument使用
  const { hasDocument, lyricsData: currentLyricsData } = useMemo(() => ({
    hasDocument: docData.hasDocument,
    lyricsData: docData.lyricsData
  }), [docData]);

  return (
    <View 
      key={renderKey}
      style={[
        styles.coverContainer,
        dynamicStyles.coverContainer,
        docfullscreen ? { flexDirection: 'column', flex: 1 } : {}
      ]}
    >
      {isLandscape ? (
        docfullscreen ? (
          // 横屏 + 全屏文档模式
          <>
            <View style={dynamicStyles.docFullscreenCoverRow}>
              <View style={styles.coverColumn}>
                <FastImage
                  style={[styles.cover, dynamicStyles.cover]}
                  source={defaultSource}
                  resizeMode="cover"
                />
                {cover && (
                  <FastImage
                    key={cover}
                    style={[
                      styles.cover,
                      dynamicStyles.cover,
                      styles.coverOverlay,
                    ]}
                    source={{ uri: cover }}
                    resizeMode="cover"
                    onLoadStart={() => { setImgLoaded(false); console.log('图片开始加载: ', cover); }}
                    onLoadEnd={() => { setImgLoaded(true); console.log('图片加载结束: ', cover); }}
                    onError={() => { setImgLoaded(false); console.log('图片加载失败: ', cover); }}
                  />
                )}
                <Image
                  source={player_cover_mask}
                  style={[styles.maskImage, dynamicStyles.maskImage]}
                  resizeMode="stretch"
                />
              </View>
              <View style={[styles.titleContainer, dynamicStyles.titleContainer]}>
                <GlobalText
                  style={[styles.title, dynamicStyles.title]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {title}
                </GlobalText>
                <View style={[styles.albumRow, dynamicStyles.albumRow]}>
                  {displayAlbumTitle ? (
                    <Touch activeOpacity={1} onPress={handleAlbumTitlePress}>
                      <GlobalText
                        style={[styles.albumTitle, dynamicStyles.albumTitle]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {displayAlbumTitle}
                      </GlobalText>
                    </Touch>
                  ) : null}
                  <Touch style={[styles.subscribeButton, dynamicStyles.subscribeButton]} onPress={handleSubscribe} activeOpacity={1}>
                    <View style={styles.subscribeButtonInner}>
                      {!isSubscribe && <Image source={icon_subscribe} style={dynamicStyles.subscribeIcon} />}
                      <GlobalText style={[styles.subscribeText, dynamicStyles.subscribeText]}>
                        {isSubscribe ? '已订阅' : '免费订阅'}
                      </GlobalText>
                    </View>
                  </Touch>
                </View>
              </View>
            </View>
            {isAISubtitleEnabled && hasDocument && (
              <DocLyricPlayer 
                style={dynamicStyles.docFullscreenLyricsContainer} 
                lyricsData={currentLyricsData}
                docfullscreen={docfullscreen}
                onDocFullscreenToggle={onDocFullscreenToggle}
              />
            )}
          </>
        ) : (
          // 横屏 + 普通模式
          <>
            <View style={{flexDirection: 'row'}}>
              <View style={styles.coverColumn}>
                <FastImage
                  style={[styles.cover, dynamicStyles.cover]}
                  source={defaultSource}
                  resizeMode="cover"
                />
                {cover && (
                  <FastImage
                    key={cover}
                    style={[
                      styles.cover,
                      dynamicStyles.cover,
                      styles.coverOverlay,
                      // { opacity: imgLoaded ? 1 : 0 }
                    ]}
                    source={{ uri: cover }}
                    resizeMode="cover"
                    onLoadStart={() => { setImgLoaded(false); console.log('图片开始加载: ', cover); }}
                    onLoadEnd={() => { setImgLoaded(true); console.log('图片加载结束: ', cover); }}
                    onError={() => { setImgLoaded(false); console.log('图片加载失败: ', cover); }}
                  />
                )}
                <Image
                  source={player_cover_mask}
                  style={[styles.maskImage, dynamicStyles.maskImage]}
                  resizeMode="stretch"
                />
              </View>
              <View style={[styles.titleContainer, dynamicStyles.titleContainer]}>
                <GlobalText
                  style={[styles.title, dynamicStyles.title]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {title}
                </GlobalText>
                <View style={[styles.albumRow, dynamicStyles.albumRow]}>
                  {displayAlbumTitle ? (
                    <Touch activeOpacity={1} onPress={handleAlbumTitlePress}>
                      <GlobalText
                        style={[styles.albumTitle, dynamicStyles.albumTitle]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {displayAlbumTitle}
                      </GlobalText>
                    </Touch>
                  ) : null}
                  <Touch style={[styles.subscribeButton, dynamicStyles.subscribeButton]} onPress={handleSubscribe} activeOpacity={1}>
                    <View style={styles.subscribeButtonInner}>
                      {!isSubscribe && <Image source={icon_subscribe} style={dynamicStyles.subscribeIcon} />}
                      <GlobalText style={[styles.subscribeText, dynamicStyles.subscribeText]}>
                        {isSubscribe ? '已订阅' : '免费订阅'}
                      </GlobalText>
                    </View>
                  </Touch>
                </View>
                {isAISubtitleEnabled && hasDocument && (
                  <DocLyricPlayer 
                    style={dynamicStyles.lyricsContainer} 
                    lyricsData={currentLyricsData}
                    docfullscreen={docfullscreen}
                    onDocFullscreenToggle={onDocFullscreenToggle}
                  />
                )}
              </View>
            </View>
          </>
        )
      ) : (
        // 竖屏模式
        docfullscreen ? (
          // 竖屏 + 全屏文档模式
          <>
            <View style={[styles.coverWrapperPortrait, dynamicStyles.coverWrapperPortrait]}>
               <FastImage
                style={[styles.cover, dynamicStyles.cover]}
                source={defaultSource}
                resizeMode="cover"
              />
              {cover && (
                <FastImage
                  key={cover}
                  style={[
                    styles.cover,
                    dynamicStyles.cover,
                    styles.coverOverlay,
                    // { opacity: imgLoaded ? 1 : 0 }
                  ]}
                  source={{ uri: cover }}
                  resizeMode="cover"
                  onLoadStart={() => { setImgLoaded(false); console.log('图片开始加载: ', cover); }}
                  onLoadEnd={() => { setImgLoaded(true); console.log('图片加载结束: ', cover); }}
                  onError={() => { setImgLoaded(false); console.log('图片加载失败: ', cover); }}
                />
              )}
            </View>
            <View style={styles.titleContainerPortrait}>
              <GlobalText
                style={[styles.title, dynamicStyles.title]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {title}
              </GlobalText>
              <View style={[styles.albumRowPortrait, dynamicStyles.albumRowPortrait]}>
                {displayAlbumTitle ? (
                  <Touch activeOpacity={1} onPress={handleAlbumTitlePress}>
                    <GlobalText
                      style={[styles.albumTitle, dynamicStyles.albumTitle]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {displayAlbumTitle}
                    </GlobalText>
                  </Touch>
                ) : null}
                <Touch style={[styles.subscribeButton, dynamicStyles.subscribeButton]} onPress={handleSubscribe} activeOpacity={1}>
                  <View style={styles.subscribeButtonInner}>
                    <Image source={icon_subscribe} style={dynamicStyles.subscribeIcon} />
                    <GlobalText style={[styles.subscribeText, dynamicStyles.subscribeText]}>
                      {isSubscribe ? '已订阅' : '免费订阅'}
                    </GlobalText>
                  </View>
                </Touch>
              </View>
            </View>
            {isAISubtitleEnabled && hasDocument && (
              <DocLyricPlayer 
                style={dynamicStyles.docFullscreenLyricsContainer} 
                lyricsData={currentLyricsData}
                docfullscreen={docfullscreen}
                onDocFullscreenToggle={onDocFullscreenToggle}
              />
            )}
          </>
        ) : (
          // 竖屏 + 普通模式
          <View style={{ width: '100%', flexDirection: 'column' }}>
            <View style={[styles.coverWrapperPortrait, dynamicStyles.coverWrapperPortrait]}>
              {cover? <FastImage
                  key={cover}
                  style={[
                    styles.cover,
                    dynamicStyles.cover,
                    // { opacity: imgLoaded ? 1 : 0 }
                  ]}
                  source={{ uri: cover }}
                  resizeMode="cover"
                />:<FastImage
                style={[styles.cover, dynamicStyles.cover]}
                source={defaultSource}
                resizeMode="cover"
              />}
            
            </View>
            <View style={styles.titleContainerPortrait}>
              <GlobalText
                style={[styles.title, dynamicStyles.title]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {title}
              </GlobalText>
              <View style={[styles.albumRowPortrait, dynamicStyles.albumRowPortrait]}>
                {displayAlbumTitle ? (
                  <Touch activeOpacity={1} onPress={handleAlbumTitlePress}>
                    <GlobalText
                      style={[styles.albumTitle, dynamicStyles.albumTitle]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {displayAlbumTitle}
                    </GlobalText>
                  </Touch>
                ) : null}
                <Touch style={[styles.subscribeButton, dynamicStyles.subscribeButton]} onPress={handleSubscribe} activeOpacity={1}>
                  <View style={styles.subscribeButtonInner}>
                    <Image source={icon_subscribe} style={dynamicStyles.subscribeIcon} />
                    <GlobalText style={[styles.subscribeText, dynamicStyles.subscribeText]}>
                      {isSubscribe ? '已订阅' : '免费订阅'}
                    </GlobalText>
                  </View>
                </Touch>
              </View>
            </View>
            
            {/* 添加额外的包装容器并确保可见性 */}
            <View style={{ 
              height: xmCarUIEle(288), 
              width: '100%', 
              marginTop: xmCarUIEle(48)
            }}>
              {isAISubtitleEnabled && hasDocument && (
                <DocLyricPlayer 
                  style={{ 
                    height: '100%', 
                    width: '100%'
                  }}
                  lyricsData={currentLyricsData}
                  docfullscreen={docfullscreen}
                  onDocFullscreenToggle={onDocFullscreenToggle}
                />
              )}
            </View>
          </View>
        )
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  coverContainer: {
    width: '100%',
    // backgroundColor: 'red',
  },
  landscapeContainer: {
    // justifyContent: 'center',
    // alignItems: 'center',
  },
  coverWrapper: {
    position: 'relative',
    alignItems: 'center',
  },
  coverWrapperPortrait: {
    alignItems: 'center',
  },
  cover: {
    overflow: 'hidden',
  },
  coverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
  },

  maskImage: {
    position: 'absolute',
    bottom: 0,
    zIndex: 0,
  },
  titleContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  titleContainerPortrait: {
    width: '100%',
    alignItems: 'center',
  },
  title: {
    fontWeight: '600',
    color: '#FFFFFF',
    minWidth: 0,
  },
  albumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  albumRowPortrait: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  albumTitle: {
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
    flexShrink: 1,
    minWidth: 0,
    textAlignVertical: 'center',
    textAlign: 'center',
  },
  subscribeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  subscribeButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
  },
  subscribeText: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  coverColumn: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  fullscreenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenLyrics: {
    width: '100%',
    height: '100%',
  },
});

export default CoverContainer; 