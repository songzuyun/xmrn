import React, { useContext, useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { StyleSheet, View, useWindowDimensions, Text, ActivityIndicator, DeviceEventEmitter, Animated, Image, Easing } from 'react-native';
import { PlayPageNavigationProp } from '../../routes/type';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import PlayStatusContext from '../../context/playStatusContext';
import PlayerPageInfoContext from '../../context/playerPageInfoContext';
import PlayerControls from '../../components/PlayerControls';
import CoverContainer from '../../components/PlayerControls/CoverContainer';
import HeaderRow from '../../components/HeaderRow';
import PlayListContainer from '../../components/PlayListContainer';
import SyncInfoBar from '../../components/PlayerControls/SyncInfoBar';
import { getParamsFromMediaId } from '../../utils';
import { PageType } from '../../types/pageType';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import NativePage from '../../specs/NativePage';
import NativeAlbumConfig from '../../specs/NativeAlbumConfig'
import NativeActivityConfig from '../../specs/NativeActivityConfig';
import NativeLog from '../../specs/NativeLog';
import { requestAlbumDetail } from '../../services/requestAlbumList';
import { AlbumDetailData } from '../../types/tabContent';
import eventPlayerReport from '../../eventPlayerReport';
import eventNewReport from '../../eventReport/eventNewReport';
import { getTracksByAlbumId } from "../../services/api";
import { usePlayProgress } from '../../context/playProgressContext';

interface AlbumInfo {
  title: string
  id: number
  announcerId: string
  announcerName: string
}

interface BarHeight {
  statusBarHeight: number
  navigationBarHeight: number
}

const PlayerPage: React.FC<PlayPageNavigationProp> = ({ route, navigation }) => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const playStatus = useContext(PlayStatusContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const [docfullscreen, setDocfullscreen] = useState(false);
  const albumInfoRef = useRef<AlbumInfo | null>(null)
  const [barHeight, setBarHeight] = useState<BarHeight | null>(null)
  // 添加旋转动画值
  const spinValue = useRef(new Animated.Value(0)).current;
  const [hasCheckedParamsOnce, setHasCheckedParamsOnce] = useState(false);
  // 专辑详情数据
  const albumDetailRef = useRef<any>(null)

  const currentTrackInfoRef = useRef<any>(null) // 记录当前最新声音信息

  const { currentTime, duration, updateProgress } = usePlayProgress();

  // 获取当前mediaId参数
  let albumId = playStatus.mediaInfo?.album_id;
  let trackId = playStatus.mediaInfo?.track_id;
  let cardId = playStatus.mediaInfo?.card_id;
  let radioId = playStatus.mediaInfo?.radio_id;
  if ((!albumId || !trackId || !cardId || !radioId) && playStatus.mediaId) {
    const params = getParamsFromMediaId(playStatus.mediaId);
    if (!albumId) albumId = params['album_id'];
    if (!trackId) trackId = params['track_id'];
    if (!cardId) cardId = params['card_id'];
    if (!radioId) radioId = params['radio_id'];
  }
  NativeLog.d("PlayerPage", "PlayerPage albumId = " + albumId);
  NativeLog.d("PlayerPage", "PlayerPage trackId = " + trackId);
  NativeLog.d("PlayerPage", "PlayerPage cardId = " + cardId);
  NativeLog.d("PlayerPage", "PlayerPage route.params  = " + JSON.stringify(route.params));

  // 监听声音变化
  useEffect(() => {
    if (!playStatus) return

    // 切换声音（上一首、下一首、播放结束自动下一首）
    if (playStatus?.mediaInfo?.track_id !== currentTrackInfoRef.current?.mediaInfo?.track_id) {
      eventNewReport.playEnd({ albumId: currentTrackInfoRef.current?.mediaInfo?.album_id || '', trackId: currentTrackInfoRef.current?.mediaInfo?.track_id || '', playDuration: currentTrackInfoRef.current?.currentTime.toString() || '' })
      eventNewReport.playStart({
        playSource: route.params.from || '',
        payType: [1, 4].includes(albumDetailRef.current?.pay_type) ? 'VIP' : '免费',
        albumName: albumDetailRef.current?.title || '',
        albumId: albumId || '',
        trackName: playStatus?.mediaInfo?.title || '',
        trackId: trackId || '',
      })
    }
    else {
      // 暂停-》播放
      if (playStatus.isPlaying && !currentTrackInfoRef.current?.isPlaying) {
        eventNewReport.playStart({
          playSource: route.params.from || '',
          payType: [1, 4].includes(albumDetailRef.current?.pay_type) ? 'VIP' : '免费',
          albumName: albumDetailRef.current?.title || '',
          albumId: albumId || '',
          trackName: playStatus?.mediaInfo?.title || '',
          trackId: trackId || '',
        })
      }
    }


    // 前2s保留上个声音的播放时长，用于结束埋点入参
    if (currentTime < 3) {
      currentTrackInfoRef.current = { ...playStatus, currentTime: currentTrackInfoRef.current?.currentTime }
    } else {
      currentTrackInfoRef.current = { ...playStatus, currentTime }
    }
  }, [playStatus, currentTime])


  useEffect(() => {
    if (screenWidth === 0 || screenHeight === 0) {
      return
    }
    const getBarHeight = async () => {
      const barHeight = await NativeActivityConfig.getSystemBarHeight()
      console.log('PlayerPage barHeight', barHeight)
      setBarHeight(barHeight)
      // console.log('PlayerPage barHeight', barHeight)
    }
    getBarHeight()
  }, [screenWidth, screenHeight]);
  // 启动旋转动画
  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    animation.start();
    // 卸载时停止动画，防止内存泄漏
    return () => {
      spinValue.stopAnimation();
    };
  }, []);

  // 创建旋转插值
  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const toggleDocFullscreen = () => {
    // eventPlayerReport.clickAIDoc(docfullscreen)
    eventNewReport.playerControlClick({ itemName: '开启全屏', albumId: albumId || '' })

    setDocfullscreen(prev => !prev);
  };


  const getAlbumInfo = async () => {
    const albumInfo = await NativeAlbumConfig.getAlbumInfo()
    if (albumInfo) {
      console.log('albumInfo', albumInfo)
      albumInfoRef.current = albumInfo
    } else {
      console.log('PlayerPage albumInfo is null');
    }
  }

  const jumpToPage = useCallback(({ page }: { page: string }) => {
    console.log('PlayerPage jumpToPage', page);
    if (albumInfoRef.current) {
      if (page === "AlbumDetailPage") {
        navigation.navigate('AlbumDetailPage', {
          albumId: albumInfoRef.current?.id,
          title: albumInfoRef.current?.title
        })
      } else if (page === "AnnouncerAlbumPage") {
        navigation.navigate('AnnouncerAlbumPage', {
          announcerId: albumInfoRef.current?.announcerId,
          title: albumInfoRef.current?.announcerName
        })
      } else {
        console.log('PlayerPage albumInfoRef.current is null');
      }
    } else {
      console.log('PlayerPage jump to page', page);
    }
  }, [albumInfoRef])

  useEffect(() => {
    getAlbumInfo()
    const subscription = DeviceEventEmitter.addListener('jump', jumpToPage)
    return () => {
      subscription.remove()
    }
  }, []);

  console.log('PlayerPage playStatus', playStatus);
  useEffect(() => {
    NativeRNAudioPlayer.isEntryPlayer(true);
    NativePage.setPageType(PageType.PAGE_TYPE_PLAYER);
    const unsubscribeFocus = navigation.addListener('focus', () => {
      // 页面获得焦点时重新设置全屏
      NativePage.setPageType(PageType.PAGE_TYPE_PLAYER);

      NativeRNAudioPlayer.isEntryPlayer(true);
    });

    const unsubscribeBlur = navigation.addListener('blur', () => {
      // 页面失去焦点时退出全屏
      console.log('PlayerPage blur event - cleaning up');
      NativePage.setPageType(PageType.PAGE_TYPE_HOME);
      NativeRNAudioPlayer.isEntryPlayer(false);

      // 确保在这里完成所有清理工作，强制同步执行
      // 这样可以确保在AlbumDetailPage的focus事件触发前完成清理
    });

    return () => {
      console.log('PlayerPage unsubscribeFocus');
      // 组件卸载时的清理工作
      // 注意：由于我们已经在blur事件中处理了大部分清理逻辑
      // 这里只需要取消事件监听
      unsubscribeFocus();
      unsubscribeBlur();
    };
  }, []);

  const isLandscape = screenWidth > screenHeight;
  console.log('PlayerPage isLandscape', isLandscape);
  const handleBack = () => {
    if (docfullscreen) {
      // eventPlayerReport.clickExitFullscreen()
      eventNewReport.playerControlClick({ itemName: '退出全屏', albumId: albumId || '' })

      setDocfullscreen(prev => !prev);
      return
    }
    navigation.goBack();
  };

  const backgroundColor = useMemo(() => {
    return pageInfo.spatialdominantColor || '#000000';
  }, [pageInfo.spatialdominantColor]);


  let originMargintop = isLandscape ? xmCarUIShortSpace(44) : xmCarUIEle(44)
  if (originMargintop - (barHeight?.statusBarHeight ?? 0) < 30) {
    originMargintop = (barHeight?.statusBarHeight ?? 0) + 30
  }
  

  useEffect(() => {
    return () => {
      setHasCheckedParamsOnce(false);
    }
  }, []);

  useEffect(() => {
    // 只在首次挂载时做参数一致性校验
    NativeLog.d("PlayerPage", "PlayerPage hasCheckedParamsOnce = " + hasCheckedParamsOnce);
    if ((!route.params || !(route.params.albumId || route.params.trackId || route.params.cardId || route.params.radioId))) {
      setHasCheckedParamsOnce(true);
    }
    else if (!hasCheckedParamsOnce) {
      const isParamsMatch =
        (route.params.albumId && String(route.params.albumId) === String(albumId)) ||
        (route.params.trackId && String(route.params.trackId) === String(trackId)) ||
        (route.params.cardId && String(route.params.cardId) === String(cardId)) ||
        (route.params.radioId && String(route.params.radioId) === String(radioId));
      NativeLog.d("PlayerPage", "PlayerPage isParamsMatch = " + isParamsMatch);
      if (isParamsMatch) {
        setHasCheckedParamsOnce(true);
      }
    }

  }, [route.params, albumId, trackId, cardId, radioId, hasCheckedParamsOnce]);

  useEffect(() => {
    if (hasCheckedParamsOnce) {
      const fetchData = async () => {
        let props = {}
        if (albumId) {
          // const res = await requestAlbumDetail(albumId)
          // const data: AlbumDetailData = JSON.parse(res);

          const response = await getTracksByAlbumId({ album_id: String(albumId.toString()), page: 1, limit: 1 }) // 只拿专辑信息，不需要声音列表
          // console.log('------albumDetail', response);
          const data = response?.data?.album
          albumDetailRef.current = data
          const albumTypeText = [1, 4].includes(data.pay_type) ? 'VIP' : '免费'
          eventNewReport.playerPageEntry({ albumName: data.title, albumId: data.id.toString(), albumType: albumTypeText })

          // props = {
          //   albumId: data.id.toString(),
          //   albumTitle: data.title,
          //   trackId: trackId?.toString() || '',
          //   categoryName: data.category_id.toString() || '',
          //   trackTitle: playStatus.mediaInfo?.title || '',
          //   currPageContentType: "track",
          //   currPageContentId: trackId?.toString() || '',
          //   from: route.params.from || '',
          // }
          // eventPlayerReport.playerPageEntry(props);
        }
        console.log('PlayerPage props', props);
      };
      fetchData();
    }
    return () => {
      if (albumDetailRef.current) {
        const albumTypeText = [1, 4].includes(albumDetailRef.current?.pay_type) ? 'VIP' : '免费'
        eventNewReport.playerPageExit({ albumName: albumDetailRef.current?.title, albumId: albumDetailRef.current?.id.toString(), albumType: albumTypeText })
      }
    }
  }, [hasCheckedParamsOnce]);

  // 渲染时判断
  if (!hasCheckedParamsOnce) {
    // 渲染 loading
    return (
      <View style={{ flex: 1, backgroundColor: '#666574' }}>
        <HeaderRow
          onPressBack={handleBack}
          isLandscape={isLandscape}
          docfullscreen={docfullscreen}
          style={{ marginTop: originMargintop }}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Animated.Image
            source={require('../../images/player_loading.webp')}
            style={{
              width: xmCarUIShortSpace(80),
              height: xmCarUIShortSpace(80),
              transform: [{ rotate: spin }]
            }}
          />
        </View>
      </View>
    );
  }
  console.log('PlayerPage 参数一致性校验通过');
  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={styles.mainContent}>
        <View style={[
          styles.leftContent,
          {
            flex: isLandscape ? (docfullscreen ? 1 : 0.73) : 1
          }
        ]}>
          <HeaderRow
            onPressBack={handleBack}
            isLandscape={isLandscape}
            docfullscreen={docfullscreen}
            style={{
              marginTop: originMargintop,
            }}
          />
          <View style={[styles.leftContentInner, {
            marginHorizontal: isLandscape ? xmCarUIEle(144) : xmCarUIShortSpace(88),
            marginBottom: isLandscape ? xmCarUIShortSpace(80) : xmCarUIEle(80),
          }]}>
            <PlayerControls docfullscreen={docfullscreen} />
            <View style={{ height: isLandscape ? xmCarUIShortSpace(54) : xmCarUIEle(54) }}></View>
            <View style={{ flex: 1, justifyContent: 'center' }}>
              {!docfullscreen && (
                <View style={{ alignItems: 'center', width: isLandscape ? xmCarUIShortSpace(360) : '100%' }}>
                  <SyncInfoBar />
                </View>
              )}
              <View style={{ height: isLandscape ? xmCarUIShortSpace(32) : xmCarUIEle(32) }}></View>
              <CoverContainer onDocFullscreenToggle={toggleDocFullscreen} docfullscreen={docfullscreen} />
            </View>
          </View>
        </View>
        {isLandscape && !docfullscreen && <View style={[styles.content, {
          backgroundColor,
          flex: 0.27,
          overflow: 'hidden',
        }]}>
          <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.2)' }]} />
          <PlayListContainer style={{ marginBottom: xmCarUIShortSpace(104) }} />
        </View>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  leftContent: {
    justifyContent: 'flex-end',
  },
  leftContentInner: {
    flex: 1,
    flexDirection: 'column-reverse',
  },
  content: {
    flex: 0.27,
    position: 'relative',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});

export default PlayerPage; 