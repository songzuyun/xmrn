import React, { useContext, useMemo, useCallback, useState, useEffect } from 'react';
import { StyleSheet, View, Image, NativeModules, useWindowDimensions, ViewStyle, ImageStyle, TextStyle } from 'react-native';
import { xmCarUIEle, xmCarUIShortFont, xmCarUIShortSpace } from '../../../utils/bigScreen';
import { FastImage, BetterImage, Touch } from '@xmly/rn-components';
import PlayStatusContext from '../../../context/playStatusContext';
import PlayerPageInfoContext from '../../../context/playerPageInfoContext';
import useApp from '../../../hooks/useApp';
import scene_listen_mask from '../../../appImages/scene_listen_mask';
import GlobalText from '../../GlobalText';
import IconFont from '../../IconFont';
import default_album_cover_dark from '../../../appImages/default_album_cover_dark';
import default_album_cover_light from '../../../appImages/default_album_cover_light';
import icon_subscribe from '../../../appImages/icon_subscribe';
import player_cover_mask from '../../../appImages/player_cover_mask';

const CoverContainer: React.FC = () => {
  const playStatus = useContext(PlayStatusContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const { isDarkMode, userInfo } = useApp();
  const { width, height } = useWindowDimensions();

  const isLandscape = useMemo(() => width > height, [width, height]);

  const { title, cover, albumTitle, isSubscribe } = useMemo(() => ({
    title: playStatus.mediaInfo?.title || '',
    cover: playStatus.mediaInfo?.cover,
    albumTitle: pageInfo.albumTitle || '',
    isSubscribe: pageInfo.isSubscribe || false
  }), [playStatus.mediaInfo, pageInfo.albumTitle, pageInfo.isSubscribe]);

  const displayAlbumTitle = useMemo(() => {
    return albumTitle || '';
  }, [albumTitle]);
  console.log('cover = ', cover);
  // Check if user is logged in using detailInfo.isLogin
  const isLoggedIn = useMemo(() => !!userInfo.detailInfo?.isLogin, [userInfo.detailInfo?.isLogin]);

  const handleSubscribe = useCallback(() => {
    if (!isLoggedIn) {
      // Navigate to login page
      NativeModules.Page.start(`tingcar://open?msg_type=login`);
    } else {
      // Call subscribe function
      NativeModules.RNAudioPlayer.subscribe();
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

  const dynamicStyles = useMemo(() => ({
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
        marginBottom: xmCarUIEle(40),
    } as ViewStyle,
    cover: {
        borderRadius: xmCarUIEle(6),
        width: isLandscape ? xmCarUIShortSpace(360) : xmCarUIEle(360),
        height: isLandscape ? xmCarUIShortSpace(360) : xmCarUIEle(360),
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
  }), [isLandscape]);

  return (
    <>
      <View style={[
        styles.coverContainer,
        dynamicStyles.coverContainer
      ]}>
        {isLandscape ? (
          // 横屏布局
          <>
            <View style={{flexDirection: 'row'}}>
              <View style={styles.coverColumn}>
                <FastImage
                  style={[styles.cover, dynamicStyles.cover]}
                  source={isDarkMode ? default_album_cover_dark : default_album_cover_light}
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
                    <GlobalText
                      style={[styles.albumTitle, dynamicStyles.albumTitle]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {displayAlbumTitle}
                    </GlobalText>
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
          </>
        ) : (
          // 竖屏布局
          <>
            <View style={[styles.coverWrapperPortrait, dynamicStyles.coverWrapperPortrait]}>
               <FastImage
                style={[styles.cover, dynamicStyles.cover]}
                source={isDarkMode ? default_album_cover_dark : default_album_cover_light}
                resizeMode="cover"
              />
              {cover && (
                <FastImage
                  key={cover}
                  style={[
                    styles.cover,
                    dynamicStyles.cover,
                    styles.coverOverlay,
                    { opacity: imgLoaded ? 1 : 0 }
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
                  <GlobalText
                    style={[styles.albumTitle, dynamicStyles.albumTitle]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {displayAlbumTitle}
                  </GlobalText>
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
          </>
        )}
      </View>
    </>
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
});

export default CoverContainer; 