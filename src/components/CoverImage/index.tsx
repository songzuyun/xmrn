import React, { memo, useContext, useEffect, useRef, useState } from 'react'
import { findNodeHandle, Image, StyleSheet, Text, TouchableOpacity, View, StyleProp, ViewStyle } from 'react-native'
import { FastImage, BetterImage } from '@xmly/rn-components'
import LinearGradient from 'react-native-linear-gradient'
import isEqual from 'lodash.isequal'
import { numberToString } from '@xmly/rn-utils'
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIPic } from '../../utils/bigScreen'
import { Tag } from '../../types/tabContent'
import useApp from '../../hooks/useApp'
import { ThemeContext } from '../../context/themeContext'
import icon_play from '../../appImages/icon_play'
import album_icon_play from '../../appImages/album_icon_play'
import album_icon_pause from '../../appImages/album_icon_pause'
import img_rank_number_bg from '../../appImages/img_rank_number_bg'
import num_1 from '../../appImages/num_1'
import num_2 from '../../appImages/num_2'
import num_3 from '../../appImages/num_3'
import getImageMainColor from '../../utils/getImageMainColor'
import BlurView from '../BlurView'
import PlayStatusContext, { PlaybackState } from '../../context/playStatusContext'
import { useAlbumLayout } from '../../context/AlbumlayoutContext'
import GlobalText from '../GlobalText'
import useRNImage from '../../hooks/useRNImage'
import imageLoader from '../../utils/imageLoader'
import vip_icon from '../../appImages/vip_icon';

type Props = {
  cover?: string | null | undefined
  playCount?: number
  tags?: Tag[] | null | undefined
  payType?: number
  withRankNumber?: boolean
  rankNumber?: number
  withLineGradient?: boolean
  colors?: string[]
  renderImageInnerContent?: () => React.ReactElement | null
  playerId?: string | null | undefined
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  hideTag?: boolean // 声音卡片隐藏角标
}

const CoverImage = ({
  cover,
  playCount,
  tags,
  payType,
  withRankNumber,
  rankNumber,
  withLineGradient,
  colors,
  renderImageInnerContent,
  playerId,
  onPress,
  style,
  hideTag
}: Props) => {
  const imageRef = useRef<any>(null)
  const playStatus = useContext(PlayStatusContext)
  const playState = React.useMemo(() => playStatus.state, [playStatus.state])
  const playMediaInfo = React.useMemo(() => playStatus.mediaInfo, [playStatus.mediaInfo])
  const { albumItemWidth } = useAlbumLayout()
  const { default_album_cover: defaultSource } = useRNImage()

  // 检查默认封面是否可用（resolveAssetSource 可能返回 { uri: '' }，这种情况不可用）
  const hasValidDefaultSource = React.useMemo(() => {
    if (!defaultSource) return false
    const resolved = Image.resolveAssetSource(defaultSource as any)
    return !!resolved && typeof resolved.uri === 'string' && resolved.uri.length > 0
  }, [defaultSource])

  // 将本地资源转换为 { uri } 形式，FastImage 对数字资源可能会转换出空 uri
  const defaultSourceObj = React.useMemo(() => {
    if (!hasValidDefaultSource) return undefined
    const resolved = Image.resolveAssetSource(defaultSource as any)
    // console.log('resolved', resolved)
    return { uri: resolved.uri } as const
  }, [hasValidDefaultSource, defaultSource])

  // 计算是否是当前播放的曲目或专辑
  const isCurrentMedia = playerId &&
    (playMediaInfo?.album_id === playerId.toString() ||
      playMediaInfo?.track_id === playerId.toString() ||
      playMediaInfo?.normal_radio_id === playerId.toString())
  // console.log('playMediaInfo', playMediaInfo)
  // console.log('playerId', playerId)
  const [mainColor, setMainColor] = useState<string>('')

  const picSize = Number((style as ViewStyle)?.height) || albumItemWidth * 0.9
  const picWidth = Number((style as ViewStyle)?.width) || picSize
  const picSmallSide = Math.min(picSize, picWidth)
  // 添加调试用的useEffect，监控状态变化
  // useEffect(() => {
  //   if (playerId) {
  //     const isPlaying = playState === PlaybackState.STATE_PLAYING && isCurrentMedia
  //     // console.log(`专辑ID: ${playerId}, 当前状态: ${isPlaying ? '暂停' : '播放'}, isCurrentMedia: ${isCurrentMedia}`)
  //   }
  // }, [playerId, playState, isCurrentMedia])

  useEffect(() => {
    let isMounted = true;

    if (withRankNumber && rankNumber !== undefined && rankNumber <= 3 && cover) {
      getImageMainColor(cover).then(res => {
        if (isMounted) {
          setMainColor(`rgb(${res.r}, ${res.g}, ${res.b})`);
        }
      }).catch(() => { });
    }

    return () => {
      isMounted = false;
    };
  }, [cover, withRankNumber, rankNumber]);

  // 付费类型pay_type；0=免费,1=VIP,2=单购,3=限免,4=VIP&单购
  const renderTag = () => {
    if (hideTag) {
      return null
    }
    if (payType === 1 || payType === 4) {
      const width = xmCarUIEle(68)
      const height = xmCarUIEle(30)
      return (
        <View style={styles.tagWrapper}>
          <Image
            style={[styles.tagCover, { width, height }]}
            source={vip_icon}
          />
        </View>
      )
    } else {
      return null
    }
    // if (tags && tags.length > 0) {
    //   const width = (tags[0].height / tags[0].width) * xmCarUIEle(30)
    //   const height = xmCarUIEle(30)
    //   return (
    //     <View style={styles.tagWrapper}>
    //       {tags[0].url &&<FastImage
    //         key={tags[0].url}
    //         style={[styles.tagCover, { width, height }]}
    //         source={{ uri: tags[0].url }}
    //         imgWidth={width}
    //         imgHeight={height}
    //       />}
    //     </View>
    //   )
    // } else {
    //   return null
    // }
  }

  const renderRankNumber = () => {
    if (withRankNumber && rankNumber !== undefined && rankNumber <= 3) {
      return (
        <View style={styles.rankNumberWrapper}>
          <Image
            style={[
              styles.rankNumberBg,
              mainColor ? { tintColor: mainColor } : {},
            ]}
            source={img_rank_number_bg}
          />
          <Image
            style={[
              styles.rankNumberIcon,
              {
                width: xmCarUIEle(
                  rankNumber === 1
                    ? 17
                    : rankNumber === 2
                      ? 23
                      : rankNumber === 3
                        ? 25
                        : 0,
                ),
                height: xmCarUIEle(
                  rankNumber === 1
                    ? 36
                    : rankNumber === 2
                      ? 36
                      : rankNumber === 3
                        ? 37
                        : 0,
                ),
              },
            ]}
            source={
              rankNumber === 1
                ? num_1
                : rankNumber === 2
                  ? num_2
                  : rankNumber === 3
                    ? num_3
                    : ''
            }
          />
        </View>
      )
    } else {
      return null
    }
  }
  const coverContent = (
    <View>
      {withLineGradient && colors && colors.length > 0 ? (
        <LinearGradient style={styles.cover} colors={colors} />
      ) : (
        <View style={[styles.cover, { width: picWidth, height: picSize }]}>
          {defaultSourceObj && (
            <FastImage
              style={[styles.cover, { width: picSmallSide, height: picSmallSide, position: 'absolute' }]}
              source={defaultSourceObj}
              resizeMode="cover"
            />
          )}

          {cover ? (
            <FastImage
              ref={imageRef}
              key={`${cover}-${picSize}`}
              style={[
                styles.cover,
                {
                  width: picSmallSide,
                  height: picSmallSide,
                }
              ]}
              source={{ uri: cover }}
              resizeMode="cover"
              onError={() => console.log('图片加载失败: ', cover)}
            />
          ) : null}
        </View>
      )}
      <View style={[styles.innerContent, { width: picSmallSide, height: picSmallSide }]}>
        {typeof renderImageInnerContent === 'function'
          ? renderImageInnerContent()
          : null}
        {renderRankNumber()}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, style]}>
      {onPress ? (
        <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
          {coverContent}
        </TouchableOpacity>
      ) : (
        coverContent
      )}
      <Image
        style={[
          styles.coverMask,
          {
            width: picSmallSide * 0.172,
            height: picSmallSide,
          }
        ]}
        resizeMode='stretch'
        source={imageLoader.loadImage('icon_cover_cd')}
      />
      {/* {typeof playCount === 'number' ? (
        <View style={styles.playCountWrapper}>
          {viewNode && (
            <View style={{ position: 'absolute' }}>
              <BlurView
                width={xmUIEle(130)}
                height={xmUIEle(36)}
                viewRef={viewNode}
              />
            </View>
          )}
          <Image style={styles.playIcon} source={icon_play} />
          <GlobalText style={styles.label}>{numberToString(playCount)}</GlobalText>
        </View>
      ) : null} */}

      {/* 播放状态图标 */}
      {playerId && (
        <View style={styles.playerIconWrapper}>
          <Image
            source={
              playState === PlaybackState.STATE_PLAYING && isCurrentMedia
                ? album_icon_pause
                : album_icon_play
            }
            style={styles.playerIcon}
            resizeMode="cover"
          />
        </View>
      )}

      {renderTag()}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: xmCarUIEle(6),
  },
  cover: {
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
  },
  innerContent: {
    position: 'absolute',
    overflow: 'hidden',
    borderRadius: xmCarUIEle(6),
  },
  coverMask: {
    position: 'absolute',
    zIndex: 1,
    height: '100%',
    right: 0,
  },
  // playCountWrapper: {
  //   flexDirection: 'row',
  //   position: 'absolute',
  //   left: xmCarUIEle(11),
  //   bottom: xmCarUIEle(16),
  //   alignItems: 'center',
  //   paddingHorizontal: xmCarUIEle(10),
  //   paddingVertical: xmCarUIEle(4),
  //   backgroundColor: 'rgba(0,0,0,0.4)',
  //   borderRadius: xmCarUIEle(100),
  //   overflow: 'hidden',
  //   zIndex: 1,
  // },
  // playIcon: {
  //   width: xmCarUIEle(18.7),
  //   height: xmCarUIEle(18.7),
  //   marginRight: xmCarUIHSpace(2),
  // },
  // label: {
  //   fontSize: xmCarUIFont(20.78),
  //   fontWeight: '500',
  //   lineHeight: xmCarUIEle(27),
  //   color: '#FFFFFF',
  // },
  tagWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  tagCover: {
    borderTopLeftRadius: xmCarUIEle(6),
    overflow: 'hidden',
  },
  rankNumberWrapper: {
    position: 'absolute',
    top: xmCarUIEle(-14),
    right: xmCarUIEle(-14),
    zIndex: 1,
    width: xmCarUIEle(88),
    height: xmCarUIEle(88),
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankNumberBg: {
    position: 'absolute',
    width: xmCarUIEle(88),
    height: xmCarUIEle(88),
  },
  rankNumberIcon: {
    zIndex: 10,
    marginTop: xmCarUIEle(-5),
    marginLeft: xmCarUIEle(10),
  },
  playerIconWrapper: {
    position: 'absolute',
    left: xmCarUIEle(4),
    bottom: xmCarUIEle(0),
    zIndex: 2,
  },
  playerIcon: {
    width: xmCarUIEle(64),
    height: xmCarUIEle(64),
    resizeMode: 'cover',
  },
})

// 自定义比较函数，只比较关键属性
const arePropsEqual = (prevProps: Props, nextProps: Props) => {
  // 必须比较的关键属性
  return (
    prevProps.cover === nextProps.cover &&
    prevProps.playerId === nextProps.playerId &&
    prevProps.playCount === nextProps.playCount &&
    prevProps.rankNumber === nextProps.rankNumber &&
    isEqual(prevProps.tags, nextProps.tags)
  );
};

export default memo(CoverImage, arePropsEqual)
