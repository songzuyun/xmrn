import React, { useContext, useMemo, useCallback, useState, useEffect, useRef, createContext } from 'react';
import { StyleSheet, View, Image, NativeModules, useWindowDimensions, ViewStyle, ImageStyle, TextStyle, LayoutChangeEvent } from 'react-native';
import { xmCarUIEle, xmCarUIShortFont, xmCarUIShortSpace } from '../../../utils/bigScreen';
import { BetterImage, FastImage, Touch } from '@xmly/rn-components';
import PlayStatusContext from '../../../context/playStatusContext';
import PlayerPageInfoContext from '../../../context/playerPageInfoContext';
import useApp from '../../../hooks/useApp';
import GlobalText from '../../GlobalText';
import icon_subscribe from '../../../appImages/icon_subscribe';
import player_cover_mask from '../../../appImages/player_cover_mask';
import useRNImage from '../../../hooks/useRNImage';
import DocLyricPlayer from '../../DocLyricPlayer';
import requestAIDoc from '../../../services/requestAIDoc';
import CryptoJS from 'crypto-js';
import { useAISubtitle } from '../../../context/AISubtitleContext';
import { useNavigation } from '@react-navigation/native';
import NativeRNAudioPlayer from '../../../specs/NativeRNAudioPlayer';
import NativePage from '../../../specs/NativePage';
import { RootNavigationProps } from '../../../routes/type';
import LinearGradient from 'react-native-linear-gradient';
import eventPlayerReport from '../../../eventPlayerReport';
import eventNewReport from '../../../eventReport/eventNewReport';
import { getSubscribe, getUnsubscribe, getTracksByAlbumId } from "../../../services/api";
import { AlbumDetailData } from "../../../types/tabContent";
import NativeToast from '../../../specs/NativeToast';


// AI文档返回结果接口
export interface AIDocResult {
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
export type LyricsData = LyricSegment[];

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

// 创建一个图片Context，避免重渲染时传递新的props
const CoverContext = createContext<{
  coverUri?: string;
  defaultSource: any;
}>({ defaultSource: null });
// 修改MemoCoverImage组件的接口
const MemoCoverImage = React.memo(({
  style,
  maskImage,
  maskStyle,
  width,
  height,
  isFullscreen,
  isLandscapeMode
}: {
  style: any,
  maskImage?: any,
  maskStyle?: any,
  width?: number,
  height?: number,
  isFullscreen: boolean,
  isLandscapeMode: boolean
}) => {
  // 使用Context获取coverUri和defaultSource
  const { coverUri, defaultSource } = useContext(CoverContext);
  console.log('coverUri', coverUri)
  // 在组件内部声明一个useEffect，专门跟踪style变化
  useEffect(() => {
    console.log('MemoCoverImage接收到新style:', {
      styleWidth: style?.width,
      styleHeight: style?.height,
      propWidth: width,
      propHeight: height,
      isFullscreen,
      isLandscapeMode,
      timestamp: new Date().getTime()
    });
  }, [style?.width, style?.height, width, height, isFullscreen, isLandscapeMode]);

  // 生成缓存key，用于区分不同尺寸的图片
  const getCacheKey = useCallback((uri: string, isFullscreen: boolean, isLandscape: boolean) => {
    if (!uri) return '';
    // 示例: https://example.com/image.jpg?size=landscape_fullscreen
    const sizeSuffix = isLandscape
      ? (isFullscreen ? 'landscape_small' : 'landscape_large')
      : (isFullscreen ? 'portrait_small' : 'portrait_large');

    // 如果URI已经包含查询参数，添加&size=，否则添加?size=
    const separator = uri.includes('?') ? '&' : '?';
    return `${uri}${separator}size=${sizeSuffix}`;
  }, []);

  // 为四种不同状态创建图片URI
  const imageUris = useMemo(() => {
    if (!coverUri) return null;

    return {
      // 横屏全屏
      landscapeFullscreen: {
        uri: getCacheKey(coverUri, true, true),
        cache: 'immutable' as const
      },
      // 横屏非全屏
      landscapeNormal: {
        uri: getCacheKey(coverUri, false, true),
        cache: 'immutable' as const
      },
      // 竖屏全屏
      portraitFullscreen: {
        uri: getCacheKey(coverUri, true, false),
        cache: 'immutable' as const
      },
      // 竖屏非全屏
      portraitNormal: {
        uri: getCacheKey(coverUri, false, false),
        cache: 'immutable' as const
      }
    };
  }, [coverUri, getCacheKey]);

  // 当前应该显示的图片源
  const currentImageSource = useMemo(() => {
    if (!imageUris) return defaultSource;

    if (isLandscapeMode) {
      return isFullscreen ? imageUris.landscapeFullscreen : imageUris.landscapeNormal;
    } else {
      return isFullscreen ? imageUris.portraitFullscreen : imageUris.portraitNormal;
    }
  }, [imageUris, isFullscreen, isLandscapeMode, defaultSource]);

  // 预加载其他尺寸图片
  useEffect(() => {
    if (!imageUris) return;

    // 预加载当前不显示的其他三种尺寸
    const preloadImages = () => {
      const allSources = [
        imageUris.landscapeFullscreen,
        imageUris.landscapeNormal,
        imageUris.portraitFullscreen,
        imageUris.portraitNormal
      ];

      // 过滤掉当前显示的图片
      // const otherSources = allSources.filter(source => 
      //   source.uri !== currentImageSource.uri
      // );
      // 预加载其他尺寸
      // if (otherSources.length > 0) {
      //   FastImage.preload(otherSources);
      // }
    };

    preloadImages();
  }, [imageUris]);

  // 合并style和直接传入的宽高
  const imageStyle = useMemo(() => ({
    ...style,
    ...(width !== undefined && height !== undefined ? { width, height } : {})
  }), [style, width, height]);

  // 创建合适尺寸的默认封面容器样式
  const defaultImageContainerStyle = useMemo(() => {
    return {
      position: 'relative' as const,
      width: width,
      height: height,
      backgroundColor: '#333', // 默认灰色背景
      borderRadius: style?.borderRadius || 6,
      overflow: 'hidden' as const,
      justifyContent: 'center' as const,
      alignItems: 'center' as const
    };
  }, [width, height, style?.borderRadius]);

  // 根据尺寸调整默认封面大小
  const defaultImageStyle = useMemo(() => {
    // 如果是全屏模式，显示较小的默认封面
    const scale = isFullscreen ? 0.5 : 1;
    return {
      width: width ? width * scale : undefined,
      height: height ? height * scale : undefined,
      opacity: 0.8
    };
  }, [width, height, isFullscreen]);

  // 如果没有封面URI，显示调整过大小的默认封面
  if (!coverUri) {
    return (
      <View style={defaultImageContainerStyle}>
        {defaultSource && <FastImage
          style={defaultImageStyle}
          source={defaultSource}
          resizeMode="contain"
        />}
      </View>
    );
  }

  // 有封面URI时的渲染
  return (
    <View style={{ position: 'relative' }}>
      {/* 先渲染默认封面作为背景 - 暂时注释掉以提高性能 */}
      {/* <FastImage
        style={imageStyle}
        source={defaultSource}
        resizeMode="cover"
      /> */}
      {/* 只渲染实际封面 */}
      {currentImageSource && <FastImage
        key={coverUri}
        style={imageStyle}
        source={currentImageSource}
        resizeMode="cover"
        onLoadStart={() => console.log('开始加载封面:', coverUri?.substring(0, 20))}
        onLoad={() => console.log('封面加载完成:', coverUri?.substring(0, 20))}
        onError={() => console.log('封面加载失败:', coverUri?.substring(0, 20))}
      />}
      {maskImage && (
        <Image
          source={maskImage}
          style={maskStyle}
          resizeMode="stretch"
        />
      )}
    </View>
  );
}, (prevProps, nextProps) => {
  // 优化比较函数，确保关键属性变化时组件会重新渲染
  return (
    prevProps.width === nextProps.width &&
    prevProps.height === nextProps.height &&
    prevProps.isFullscreen === nextProps.isFullscreen &&
    prevProps.isLandscapeMode === nextProps.isLandscapeMode
    // 注意：我们不比较coverUri，因为它来自Context
  );
});

const CoverContainer: React.FC<CoverContainerProps> = ({
  docfullscreen = false,
  onDocFullscreenToggle
}) => {
  const playStatus = useContext(PlayStatusContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const { userInfo } = useApp();
  const { width, height } = useWindowDimensions();
  const { default_album_cover: defaultSource } = useRNImage();
  const { radio_id } = useMemo(() => ({
    radio_id: playStatus.mediaInfo?.normal_radio_id
  }), [playStatus.mediaInfo?.normal_radio_id]);
  // 添加歌词数据状态
  const isMounted = useRef(true);
  // 恢复renderKey状态，用于强制重新渲染
  const [renderKey, setRenderKey] = useState(0);
  const [isShowDocument, setIsShowDocument] = useState<boolean | null>(null);
  const [albumDetail, setAlbumDetail] = useState<AlbumDetailData>(); // 改通过专辑详情里获取订阅状态
  const [isSubscribed, setIsSubscribed] = useState(false); // 新的订阅state
  // 使用AI字幕上下文
  const { isEnabled: isAISubtitleEnabled } = useAISubtitle();
  // 使用一个状态来保存解析后的文档数据
  const [docData, setDocData] = useState<{
    trackId: string | null;
    hasDocument: boolean | null;
    lyricsData: LyricsData;
  }>({ trackId: null, hasDocument: null, lyricsData: [] });
  const navigation = useNavigation<RootNavigationProps>()
  const isLandscape = useMemo(() => width > height, [width, height]);
  console.log('isLandscape', isLandscape)
  console.log('width', width)
  console.log('height', height)

  const { title, cover, albumTitle, isSubscribe, aid, albumMediaId } = useMemo(() => ({
    title: playStatus.mediaInfo?.title || '',
    cover: playStatus.mediaInfo?.cover,
    albumTitle: pageInfo.albumTitle || '',
    isSubscribe: pageInfo.isSubscribe || false,
    aid: playStatus.mediaInfo?.album_id || '',
    albumMediaId: pageInfo.albumMediaId || ''
  }), [playStatus.mediaInfo, pageInfo.albumTitle, pageInfo.isSubscribe, pageInfo.albumMediaId]);

  const displayAlbumTitle = useMemo(() => {
    return albumTitle || '';
  }, [albumTitle]);  

  console.log('isSubscribe', isSubscribe)
  // 添加专辑点击事件处理函数
  const handleAlbumTitlePress = useCallback(() => {
    // 获取pageInfo中的albumMediaId
    console.log('albumMediaId', albumMediaId)
    // 提取album_id参数
    let albumId = '';
    if (albumMediaId) {
      const match = albumMediaId.match(/album_id=([^&]+)/);
      if (match && match[1]) {
        albumId = match[1];
      }
    }
    // eventPlayerReport.clickAlbumTitle({ albumId: albumId, albumName: displayAlbumTitle, trackId: playStatus.mediaInfo?.track_id || '', trackName: playStatus.mediaInfo?.title || '', categoryName: '' })
    eventNewReport.playerControlClick({ itemName: '专辑', albumId: albumId || '' })

    if (albumId && displayAlbumTitle) {
      navigation.navigate('AlbumDetailPage', {
        title: displayAlbumTitle,
        albumId: Number(albumId),
      });
    }
  }, [pageInfo.albumMediaId, aid, displayAlbumTitle]);

  // 监听trackId变化，重置docData
  useEffect(() => {
    const currentTrackId = playStatus.mediaInfo?.track_id;
    if (currentTrackId && currentTrackId !== docData.trackId) {
      // 重置文档数据
      setDocData({ trackId: null, hasDocument: null, lyricsData: [] });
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

      requestAIDoc(
        Number(trackId)
      ).then((result: any) => {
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

  // 获取专辑详情
  useEffect(() => {
    if (!albumMediaId) return
    fetchAlbumDetail()
  }, [albumMediaId])

  // 更新订阅状态
  useEffect(() => {
    if (albumDetail) {
      setIsSubscribed(albumDetail.is_subscribed);
    }
  }, [albumDetail]);

  const fetchAlbumDetail = async () => {
    try {
      // 提取album_id参数
      let albumId = '';
      if (albumMediaId) {
        const match = albumMediaId.match(/album_id=([^&]+)/);
        if (match && match[1]) {
          albumId = match[1];
        }
      }
      const response = await getTracksByAlbumId({ album_id: String(albumId.toString()), page: 1, limit: 0 })
      // console.log('------albumDetail', response);
      const res = response.data
      const formatRes = {
        ...res.album,
        is_subscribed: res.album.is_subscribe,
        play_count: res.album.play_count
      }
      setAlbumDetail(formatRes);

      // 专辑：付费类型(0=免费,1=vip,2=单购,3=限免,4=vip|单购,5=vip抢先听(免费专辑含vip声音),6=ximi会员,7=ximi会员|单购,8=儿童会员,9=儿童会员|单购,10=svip,11=svip|单购)
      if ([2, 8, 9, 10, 11].includes(res.album.pay_type) && !res.album.is_authorized) {
        NativeToast.showToast('播放改音频需前往喜马拉雅手机端app购买')
      }
    } catch (error) {
      console.error('获取专辑详情失败:', error);
    }
  };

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
  console.log("title == ", title)
  // Check if user is logged in using detailInfo.isLogin
  const isLoggedIn = useMemo(() => !!userInfo.detailInfo?.isLogin, [userInfo.detailInfo?.isLogin]);

  // 订阅/取消订阅处理
  const handleSubscribe = useCallback(() => {
    if (!!radio_id) return;
    if (!isLoggedIn) {
      // Navigate to login page
      NativePage.start(`tingcar://open?msg_type=login`);
    } else {
      let albumId = '';
      if (albumMediaId) {
        const match = albumMediaId.match(/album_id=([^&]+)/);
        if (match && match[1]) {
          albumId = match[1];
        }
      }
      // Call subscribe function
      // eventPlayerReport.clickSubscribe(docfullscreen, { isSubscribe: isSubscribe ? "true" : "false", albumId: albumId, albumName: displayAlbumTitle, trackId: playStatus.mediaInfo?.track_id || '', trackName: playStatus.mediaInfo?.title || '', categoryName: '' })
      eventNewReport.playerControlClick({ itemName: isSubscribed ? "取消订阅" : "订阅", albumId: albumId || '' })

      // NativeRNAudioPlayer.subscribe(); // 旧逻辑

      // 新逻辑
      // 先乐观更新UI状态
      const newSubscribedState = !isSubscribed;
      setIsSubscribed(newSubscribedState);
      if (newSubscribedState) {
        NativeToast.showToast("订阅成功")
      } else {
        NativeToast.showToast("取消订阅成功")
      }

      // 处理订阅结果
      const func = newSubscribedState ? getSubscribe : getUnsubscribe
      func({ album_id: Number(albumId) }).then((res) => {
        // 成功时更新 albumDetail
        if (albumDetail) {
          setAlbumDetail({
            ...albumDetail,
            is_subscribed: newSubscribedState
          });
        }
      }).catch((error: any) => {
        // 失败时回滚状态
        console.error('订阅操作失败:', error);
        setIsSubscribed(!newSubscribedState);
        if (albumDetail) {
          setAlbumDetail({
            ...albumDetail,
            is_subscribed: !newSubscribedState
          });
        }
      });
    }
  }, [isLoggedIn, radio_id, albumDetail, isSubscribed]);


  // // 添加回imgLoaded状态
  // const [imgLoaded, setImgLoaded] = useState(false);

  // // 添加回cover变化时重置imgLoaded的effect
  // useEffect(() => {
  //   setImgLoaded(false);
  //   const timer = setTimeout(() => {
  //     setImgLoaded(true);
  //   }, 200);
  //   return () => clearTimeout(timer);
  // }, [cover]);

  // 监听cover变化，更新renderKey强制重新渲染
  useEffect(() => {
    if (cover) {
      console.log('封面地址变化，强制重新渲染:', cover);
      setRenderKey(prev => prev + 1);
    }
  }, [cover]);

  // 恢复强制重渲染逻辑，但只影响父容器布局
  useEffect(() => {
    console.log('docfullscreen changed:', docfullscreen);
    // 强制组件重新渲染，确保布局正确更新
    setRenderKey(prev => prev + 1);
  }, [docfullscreen]);

  // 监听renderKey变化，控制台打印渲染
  useEffect(() => {
    console.log('CoverContainer re-render, renderKey=', renderKey, {
      docFullscreen: docfullscreen,
      timestamp: new Date().getTime()
    });
  }, [renderKey]);

  // 添加监控文字重绘
  useEffect(() => {
    console.log('标题字体大小应该变化，监听到docfullscreen变化:', {
      docFullscreen: docfullscreen,
      timestamp: new Date().getTime()
    });
  }, [docfullscreen]);

  // 替换原有的lyricsData和hasDocument使用
  const { hasDocument, lyricsData: currentLyricsData } = useMemo(() => ({
    hasDocument: docData.hasDocument,
    lyricsData: docData.lyricsData
  }), [docData]);

  useEffect(() => {
    if (!isAISubtitleEnabled) {
      setIsShowDocument(false)
    } else {
      if (hasDocument !== null && hasDocument !== undefined) {
        setIsShowDocument(hasDocument)
      }
    }
  }, [hasDocument, isAISubtitleEnabled])

  useEffect(() => {
    if (isShowDocument !== null && isShowDocument !== undefined) {
      // eventPlayerReport.playerPageShowAIDoc(isShowDocument)
    }
  }, [isShowDocument])

  // 计算封面尺寸，移到组件级别
  const getCoverSize = useCallback((isFullscreen: boolean) => {
    return isLandscape
      ? (isFullscreen ? xmCarUIShortSpace(180) : xmCarUIShortSpace(360))
      : (isFullscreen ? xmCarUIEle(180) : xmCarUIEle(360));
  }, [isLandscape]);

  // 计算当前尺寸
  const coverSize = useMemo(() => getCoverSize(docfullscreen), [getCoverSize, docfullscreen]);

  // 记录尺寸变化
  useEffect(() => {
    console.log('封面尺寸计算结果:', {
      coverSize,
      docfullscreen,
      isLandscape,
      timestamp: new Date().getTime()
    });
  }, [coverSize, docfullscreen, isLandscape]);

  const dynamicStyles = useMemo(() => {
    console.log('开始重新计算样式，docfullscreen:', docfullscreen, { timestamp: new Date().getTime() });

    // 计算标题字体大小
    const titleFontSize = isLandscape
      ? xmCarUIShortFont(docfullscreen ? 44 : 40)
      : xmCarUIEle(docfullscreen ? 44 : 40);

    console.log('标题字体大小计算完成:', {
      docFullscreen: docfullscreen,
      titleFontSize,
      coverSize,
      timestamp: new Date().getTime()
    });

    return {
      coverContainer: isLandscape ? {
        // flex: 1,
        justifyContent: 'flex-start' as const,
        alignItems: 'center' as const,
        flexDirection: 'column' as const,
        height: xmCarUIShortSpace(392),
      } : {
        // height: xmCarUIEle(800),
        // marginTop: xmCarUIEle(78),
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
      } as ViewStyle,
      coverWrapperPortrait: {
        alignItems: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        marginBottom: xmCarUIEle(80),
      } as ViewStyle,
      // 在全屏文档模式下，封面尺寸缩小一半
      cover: {
        borderRadius: isLandscape ? xmCarUIShortSpace(6) : xmCarUIEle(6),
        // 不再设置宽高，由组件参数直接控制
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
        paddingLeft: isLandscape ? xmCarUIEle(40) : xmCarUIShortSpace(40),
        marginTop: isLandscape ? xmCarUIShortSpace(20) : xmCarUIEle(20),
        // 在全屏文档模式下，让标题容器占满宽度
        ...(docfullscreen && isLandscape ? { width: '100%' } : {}),
      } as ViewStyle,
      title: {
        // 全屏时字号为44，非全屏为40
        fontSize: isLandscape
          ? xmCarUIShortFont(docfullscreen ? 44 : 40)
          : xmCarUIEle(docfullscreen ? 44 : 40),
        lineHeight: isLandscape
          ? xmCarUIShortFont(docfullscreen ? 54 : 48)
          : xmCarUIEle(docfullscreen ? 54 : 48),
        textAlign: isLandscape ? 'left' : 'center',
        fontWeight: '600',
        paddingRight: 12, // 确保省略号有足够空间显示
      } as TextStyle,
      albumRow: {
        marginTop: isLandscape ? xmCarUIShortSpace(16) : xmCarUIEle(16),
        height: isLandscape ? xmCarUIShortSpace(42) : xmCarUIEle(42),
      } as ViewStyle,
      lyricsContainer: {
        marginTop: isLandscape ? xmCarUIShortSpace(48) : xmCarUIEle(48),
        width: '100%',
        ...(docfullscreen
          ? { flex: 1 }
          : { height: isLandscape ? xmCarUIShortSpace(150) : xmCarUIEle(288) }),
      } as ViewStyle,
      albumRowPortrait: {
        marginTop: xmCarUIEle(20),
      } as ViewStyle,
      albumTitle: {
        fontSize: isLandscape ? xmCarUIShortFont(28) : xmCarUIEle(28),
        marginRight: isLandscape ? xmCarUIEle(32) : xmCarUIShortSpace(32),
        lineHeight: isLandscape ? xmCarUIShortFont(42) : xmCarUIEle(42),
        height: isLandscape ? xmCarUIShortSpace(42) : xmCarUIEle(42),
      } as TextStyle,
      subscribeButton: {
        // width: isLandscape ? xmCarUIEle(160) : xmCarUIShortSpace(160),
        paddingLeft: isLandscape ? xmCarUIEle(16) : xmCarUIShortSpace(16),
        paddingRight: isLandscape ? xmCarUIEle(16) : xmCarUIShortSpace(16),
        height: isLandscape ? xmCarUIShortSpace(42) : xmCarUIEle(42),
        borderRadius: isLandscape ? xmCarUIShortSpace(42) : xmCarUIEle(42),
        justifyContent: 'center',
        alignItems: 'center',
      } as ViewStyle,
      subscribeIcon: {
        width: isLandscape ? xmCarUIShortFont(24) : xmCarUIEle(24),
        height: isLandscape ? xmCarUIShortFont(24) : xmCarUIEle(24),
        alignSelf: 'center',
      } as ImageStyle,
      subscribeText: {
        marginLeft: isSubscribe ? 0 : (isLandscape ? xmCarUIEle(8) : xmCarUIShortSpace(8)),
        fontSize: isLandscape ? xmCarUIShortFont(24) : xmCarUIEle(24),
        lineHeight: isLandscape ? xmCarUIShortFont(30) : xmCarUIEle(30),
        textAlignVertical: 'center',
        includeFontPadding: false,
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
        position: 'relative',
        marginTop: xmCarUIEle(10)
      } as ViewStyle,
      // 歌词底部渐变
      lyricsGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '10%',
        pointerEvents: 'none',
        zIndex: 1,
      } as ViewStyle,
      subscribeButtonInner: {
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
        height: '100%',
        paddingTop: 1,  // 轻微向下调整，解决安卓文字偏上问题
      } as ViewStyle,
    };
  }, [isLandscape, docfullscreen, coverSize]);

  // 创建Context Provider值
  const coverContextValue = useMemo(() => ({
    coverUri: cover,
    defaultSource
  }), [cover, defaultSource]);

  // 使用一个变量来存储行高计算，避免属性重复
  const lyricLineHeight = docfullscreen ? xmCarUIShortFont(96) : xmCarUIShortFont(80);

  // 添加onLayout回调来监控元素布局
  const handleGradientLayout = (event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    console.log('LyricsGradient布局完成:', { x, y, width, height });
  };

  // 在CoverContainer组件中添加渐变颜色的记忆化计算
  const gradientColors = useMemo(() => {
    // 从transparent到pageInfo.spatialdominantColor的渐变
    const dominantColor = pageInfo.spatialdominantColor || 'rgba(0, 0, 0, 0.5)';
    console.log('计算渐变颜色，dominantColor:', dominantColor);
    return ['transparent', dominantColor];
  }, [pageInfo.spatialdominantColor]); // 只在dominantColor变化时重新计算

  return (
    <CoverContext.Provider value={coverContextValue}>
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
                  <MemoCoverImage
                    style={[styles.cover, dynamicStyles.cover]}
                    maskImage={player_cover_mask}
                    maskStyle={[styles.maskImage, dynamicStyles.maskImage]}
                    width={coverSize}
                    height={coverSize}
                    isFullscreen={docfullscreen}
                    isLandscapeMode={isLandscape}
                  />
                </View>
                <View style={[
                  styles.titleContainer,
                  dynamicStyles.titleContainer,
                  // 如果没有文稿显示，让标题垂直居中
                  docfullscreen ? { justifyContent: 'center' } : null,
                  !(isShowDocument) ? { justifyContent: 'center' } : null
                ]}>
                  <GlobalText
                    style={[styles.title, dynamicStyles.title]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {title}
                  </GlobalText>
                  <View style={[styles.albumRow, dynamicStyles.albumRow]}>
                    {displayAlbumTitle ? (
                      <Touch activeOpacity={1} onPress={handleAlbumTitlePress} style={{ flexShrink: 1, overflow: 'hidden', maxWidth: '98%' }}>
                        <GlobalText
                          style={[styles.albumTitle, dynamicStyles.albumTitle]}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {displayAlbumTitle}
                        </GlobalText>
                      </Touch>
                    ) : null}
                    {!radio_id && <Touch style={[styles.subscribeButton, dynamicStyles.subscribeButton]} onPress={handleSubscribe} activeOpacity={1}>
                      <View style={dynamicStyles.subscribeButtonInner}>
                        {!isSubscribed && <Image source={icon_subscribe} style={dynamicStyles.subscribeIcon} />}
                        <GlobalText style={[styles.subscribeText, dynamicStyles.subscribeText]}>
                          {isSubscribed ? '已订阅' : '免费订阅'}
                        </GlobalText>
                      </View>
                    </Touch>}
                  </View>
                </View>
              </View>
              {isShowDocument && (
                <View style={dynamicStyles.docFullscreenLyricsContainer}>
                  <DocLyricPlayer
                    style={{ flex: 1, width: '100%', paddingTop: xmCarUIShortSpace(48) }}
                    lyricsData={currentLyricsData}
                    docfullscreen={docfullscreen}
                    onDocFullscreenToggle={onDocFullscreenToggle}
                    lineHeight={lyricLineHeight}
                  />
                  {docfullscreen && (
                    <LinearGradient
                      colors={gradientColors}
                      style={dynamicStyles.lyricsGradient}
                      onLayout={handleGradientLayout}
                      testID="gradientView"
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                    />
                  )}
                </View>
              )}
            </>
          ) : (
            // 横屏 + 普通模式
            <>
              <View style={{ flexDirection: 'row' }}>
                <View style={styles.coverColumn}>
                  <MemoCoverImage
                    style={[styles.cover, dynamicStyles.cover]}
                    maskImage={player_cover_mask}
                    maskStyle={[styles.maskImage, dynamicStyles.maskImage]}
                    width={coverSize}
                    height={coverSize}
                    isFullscreen={docfullscreen}
                    isLandscapeMode={isLandscape}
                  />
                </View>
                <View style={[
                  styles.titleContainer,
                  dynamicStyles.titleContainer,
                  // 如果没有文稿显示，让标题垂直居中
                  !isShowDocument ? { justifyContent: 'center' } : null
                ]}>
                  <GlobalText
                    style={[styles.title, dynamicStyles.title]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {title}
                  </GlobalText>
                  <View style={[styles.albumRow, dynamicStyles.albumRow]}>
                    {displayAlbumTitle ? (
                      <Touch activeOpacity={1} onPress={handleAlbumTitlePress} style={{ flexShrink: 1, overflow: 'hidden', maxWidth: '98%' }}>
                        <GlobalText
                          style={[styles.albumTitle, dynamicStyles.albumTitle]}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {displayAlbumTitle}
                        </GlobalText>
                      </Touch>
                    ) : null}
                    {!radio_id && <Touch style={[styles.subscribeButton, dynamicStyles.subscribeButton]} onPress={handleSubscribe} activeOpacity={1}>
                      <View style={dynamicStyles.subscribeButtonInner}>
                        {!isSubscribed && <Image source={icon_subscribe} style={dynamicStyles.subscribeIcon} />}
                        <GlobalText style={[styles.subscribeText, dynamicStyles.subscribeText]}>
                          {isSubscribed ? '已订阅' : '免费订阅'}
                        </GlobalText>
                      </View>
                    </Touch>
                    }
                  </View>
                  {isShowDocument && (
                    <View style={dynamicStyles.lyricsContainer}>
                      <DocLyricPlayer
                        style={{ width: '100%', height: '100%' }}
                        lyricsData={currentLyricsData}
                        docfullscreen={docfullscreen}
                        onDocFullscreenToggle={onDocFullscreenToggle}
                        lineHeight={lyricLineHeight}
                      />
                    </View>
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
                <MemoCoverImage
                  style={[styles.cover, dynamicStyles.cover]}
                  width={coverSize}
                  height={coverSize}
                  isFullscreen={docfullscreen}
                  isLandscapeMode={isLandscape}
                />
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
                    <Touch activeOpacity={1} onPress={handleAlbumTitlePress} style={{ flexShrink: 1, overflow: 'hidden', maxWidth: '98%' }}>
                      <GlobalText
                        style={[styles.albumTitle, dynamicStyles.albumTitle]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {displayAlbumTitle}
                      </GlobalText>
                    </Touch>
                  ) : null}
                  {!radio_id && <Touch style={[styles.subscribeButton, dynamicStyles.subscribeButton]} onPress={handleSubscribe} activeOpacity={1}>
                    <View style={dynamicStyles.subscribeButtonInner}>
                      {!isSubscribed && <Image source={icon_subscribe} style={dynamicStyles.subscribeIcon} />}
                      <GlobalText style={[styles.subscribeText, dynamicStyles.subscribeText]}>
                        {isSubscribed ? '已订阅' : '免费订阅'}
                      </GlobalText>
                    </View>
                  </Touch>}
                </View>
              </View>
              {isShowDocument && (
                <View style={dynamicStyles.docFullscreenLyricsContainer}>
                  <DocLyricPlayer
                    style={{ flex: 1, width: '100%' }}
                    lyricsData={currentLyricsData}
                    docfullscreen={docfullscreen}
                    onDocFullscreenToggle={onDocFullscreenToggle}
                    lineHeight={lyricLineHeight}
                  />

                  <LinearGradient
                    colors={gradientColors}
                    style={dynamicStyles.lyricsGradient}
                    onLayout={handleGradientLayout}
                    testID="gradientView"
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                  />
                </View>
              )}
            </>
          ) : (
            // 竖屏 + 普通模式
            <View style={{
              width: '100%',
              flexDirection: 'column',
              // 当没有歌词时，让内容垂直居中
              ...(!isShowDocument ? {
                flex: 1,
                justifyContent: 'center'
              } : {})
            }}>
              <View style={[
                styles.coverWrapperPortrait,
                dynamicStyles.coverWrapperPortrait,
                // 当没有歌词时，减少底部margin
                !isShowDocument ? { marginBottom: xmCarUIEle(30) } : {}
              ]}>
                <MemoCoverImage
                  style={[styles.cover, dynamicStyles.cover]}
                  width={coverSize}
                  height={coverSize}
                  isFullscreen={docfullscreen}
                  isLandscapeMode={isLandscape}
                />
              </View>
              <View style={styles.titleContainerPortrait}>
                <GlobalText
                  style={[styles.title, dynamicStyles.title]}
                  numberOfLines={isShowDocument ? 1 : 2}
                  ellipsizeMode="tail"
                >
                  {title}
                </GlobalText>
                <View style={[styles.albumRowPortrait, dynamicStyles.albumRowPortrait]}>
                  {displayAlbumTitle ? (
                    <Touch activeOpacity={1} onPress={handleAlbumTitlePress} style={{ flexShrink: 1, overflow: 'hidden', maxWidth: '98%' }}>
                      <GlobalText
                        style={[styles.albumTitle, dynamicStyles.albumTitle]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {displayAlbumTitle}
                      </GlobalText>
                    </Touch>
                  ) : null}
                  {!radio_id && <Touch style={[styles.subscribeButton, dynamicStyles.subscribeButton]} onPress={handleSubscribe} activeOpacity={1}>
                    <View style={dynamicStyles.subscribeButtonInner}>
                      {!isSubscribed && <Image source={icon_subscribe} style={dynamicStyles.subscribeIcon} />}
                      <GlobalText style={[styles.subscribeText, dynamicStyles.subscribeText]}>
                        {isSubscribed ? '已订阅' : '免费订阅'}
                      </GlobalText>
                    </View>
                  </Touch>}
                </View>
              </View>

              {/* 添加额外的包装容器并确保可见性 */}
              {isShowDocument && (<View style={{
                height: xmCarUIEle(288),
                width: '100%',
                marginTop: xmCarUIEle(48)
              }}>

                <DocLyricPlayer
                  style={{
                    height: '100%',
                    width: '100%'
                  }}
                  lyricsData={currentLyricsData}
                  docfullscreen={docfullscreen}
                  onDocFullscreenToggle={onDocFullscreenToggle}
                  lineHeight={lyricLineHeight}
                />

                <LinearGradient
                  colors={gradientColors}
                  style={[dynamicStyles.lyricsGradient, { height: xmCarUIEle(60) }]}
                  onLayout={handleGradientLayout}
                  testID="gradientView"
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                />

              </View>)}
            </View>
          )
        )}
      </View>
    </CoverContext.Provider>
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
    // marginTop: xmCarUIEle(64),
  },
  title: {
    fontWeight: '600',
    color: '#FFFFFF',
    minWidth: 0,
    marginRight: 5, // 增加右侧边距确保文字末尾省略号完整显示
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
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    height: '100%',
  },
  subscribeText: {
    // marginLeft: isSubscribe ? 0 : (isLandscape ? xmCarUIEle(8) : xmCarUIShortSpace(8)),
    // fontSize: isLandscape ? xmCarUIShortFont(24) : xmCarUIEle(24),
    // lineHeight: isLandscape ? xmCarUIShortFont(30) : xmCarUIEle(30),
    color: 'rgba(255, 255, 255, 0.8)',
    textAlignVertical: 'center',
    includeFontPadding: false,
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

export default React.memo(CoverContainer); 