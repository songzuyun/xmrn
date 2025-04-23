import React, { useContext, useMemo, useCallback } from 'react';
import { StyleSheet, View, Image, NativeModules } from 'react-native';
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

const CoverContainer: React.FC = () => {
  const playStatus = useContext(PlayStatusContext);
  const { pageInfo } = useContext(PlayerPageInfoContext);
  const { isDarkMode, userInfo } = useApp();

  const { title, cover, albumTitle, isSubscribe } = useMemo(() => ({
    title: playStatus.mediaInfo?.title || '',
    cover: playStatus.mediaInfo?.cover,
    albumTitle: pageInfo.albumTitle || '',
    isSubscribe: pageInfo.isSubscribe || false
  }), [playStatus.mediaInfo?.title, playStatus.mediaInfo?.cover, pageInfo.albumTitle, pageInfo.isSubscribe]);

  const displayAlbumTitle = useMemo(() => {
    return albumTitle || '';
  }, [albumTitle]);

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

  return (
    <View style={styles.coverContainer}>
      <View style={styles.coverWrapper}>
        <FastImage 
          style={[styles.cover, { width: xmCarUIShortSpace(360), height: xmCarUIShortSpace(360), position: 'absolute' }]}
          source={isDarkMode ? default_album_cover_dark : default_album_cover_light}
          resizeMode="cover"
        />
        {cover && (
          <BetterImage
            style={[styles.cover, { width: xmCarUIShortSpace(360), height: xmCarUIShortSpace(360) }]}
            source={{ uri: cover }}
            resizeMode="cover"
            onError={() => console.log('图片加载失败: ', cover)}
            imgWidth={xmCarUIShortSpace(360)}
            imgHeight={xmCarUIShortSpace(360)}
          />
        )}
        <Image 
          source={scene_listen_mask}
          style={styles.maskImage}
          resizeMode="stretch"
        />
      </View>
      <View style={styles.titleContainer}>
        <View style={{flexDirection: 'row'}}>
          <GlobalText
            style={styles.title}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {title}
          </GlobalText>
        </View>
        <View style={styles.albumRow}>
          {displayAlbumTitle ? (
            <GlobalText 
              style={styles.albumTitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {displayAlbumTitle}
            </GlobalText>
          ) : null}
          <Touch style={styles.subscribeButton} onPress={handleSubscribe}>
            <View style={styles.subscribeButtonInner}>
              <Image source={icon_subscribe} style={[styles.subscribeIcon]} />
              <GlobalText style={styles.subscribeText}>
                {isSubscribe ? '已订阅' : '免费订阅'}
              </GlobalText>
            </View>
          </Touch>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  coverContainer: {
    height: xmCarUIEle(368),
    marginTop: xmCarUIEle(78),
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  coverWrapper: {
    position: 'relative',
  },
  cover: {
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
  },
  maskImage: {
    position: 'absolute',
    bottom: 0,
    left: xmCarUIEle(-100),
    width: xmCarUIEle(600),
    height: xmCarUIEle(120),
    zIndex: 0,
  },
  titleContainer: {
    marginLeft: xmCarUIEle(10),
    marginTop: xmCarUIShortSpace(20),
    flex: 1,
    overflow: 'hidden',
  },
  title: {
    fontSize: xmCarUIEle(40),
    fontWeight: '600',
    color: '#FFFFFF',
    minWidth: 0,
  },
  albumRow: {
    marginTop: xmCarUIShortSpace(16),
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: xmCarUIEle(42),
  },
  albumTitle: {
    fontSize: xmCarUIEle(28),
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
    marginRight: xmCarUIEle(32),
    flexShrink: 1,
    minWidth: 0,
    lineHeight: xmCarUIEle(42),
    height: xmCarUIEle(42),
    textAlignVertical: 'center',
  },
  subscribeButton: {
    width: xmCarUIEle(160),
    height: xmCarUIEle(42),
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: xmCarUIEle(100),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  subscribeButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
  },
  subscribeIcon: {
    width: xmCarUIShortFont(24),
    height: xmCarUIShortFont(24),
  },
  subscribeText: {
    marginLeft: xmCarUIEle(8),
    fontSize: xmCarUIShortFont(24),
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: xmCarUIShortSpace(32),
  },
});

export default CoverContainer; 