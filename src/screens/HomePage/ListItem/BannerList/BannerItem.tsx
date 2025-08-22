import {
  Image,
  ImageBackground,
  NativeModules,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native'
import React, { memo, useCallback, useContext, useEffect, useState, useRef } from 'react'
import LinearGradient from 'react-native-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import { BannerCardType, BannerItemData } from '../../../../types/tabContent'
import {
  xmCarUIEle,
  xmCarUIFont,
  xmCarUIHSpace,
  xmCarUIVSpace,
} from '../../../../utils/bigScreen'
import { Touch } from '@xmly/rn-components'
import useApp from '../../../../hooks/useApp'
import banner_tag_vip from '../../../../appImages/banner_tag_vip'
import banner_tag_vip_no from '../../../../appImages/banner_tag_vip_no'
import banner_tag_svip from '../../../../appImages/banner_tag_svip'
import banner_tag_svip_no from '../../../../appImages/banner_tag_svip_no'
import banner_tag_child_vip from '../../../../appImages/banner_tag_child_vip'
import banner_tag_child_vip_no from '../../../../appImages/banner_tag_child_vip_no'
import banner_vip_bg from '../../../../appImages/banner_vip_bg'
import img_default_user_cover from '../../../../appImages/img_default_user_cover'
import img_banner_play from '../../../../appImages/img_banner_play'
import banner_cover_mask from '../../../../appImages/banner_cover_mask'
import { ThemeContext } from '../../../../context/themeContext'
import isEqual from 'lodash.isequal'
import PlayStatusContext, { PlaybackState } from '../../../../context/playStatusContext'
import banner_icon_play from '../../../../appImages/banner_icon_play'
import banner_icon_pause from '../../../../appImages/banner_icon_pause'
import { getItemBackgroundColor } from '../../../../utils'
import GlobalText from '../../../../components/GlobalText'
import { PLAYER_SOURCE, useWebSocket } from '../../../../context/webSocketService'
import NativeRNAudioPlayer from '../../../../specs/NativeRNAudioPlayer'
import NativePage from '../../../../specs/NativePage'
import { RootNavigationProps } from '../../../../routes/type'
import NativeLog from '../../../../specs/NativeLog'
import eventReport from '../../../../eventReport'
import eventNewReport from '../../../../eventReport/eventNewReport'
import { safetyToString } from '@xmly/rn-utils'

type Props = {
  item: BannerItemData
  index: number
  width?: number
  style?: ViewStyle
  moduleId?: string
  moduleName?: string
}

const BannerItem = ({ item, index, width, style, moduleId = '', moduleName = '' }: Props) => {
  const { userInfo } = useApp()
  const theme = useContext(ThemeContext)
  const playStatus = useContext(PlayStatusContext)
  const navigation = useNavigation<RootNavigationProps>()
  const currentTime = Date.now()
  const { loadEpisodeListInfo, updateCurrentRadioType } = useWebSocket()

  // console.log('item = ', item)
  let card_segment_list =
    item.type === BannerCardType.CARD
      ? (() => {
        // 先尝试筛选符合时间条件的片段
        const filteredList = item.card?.card_segment_list.filter((segment) => {
          const durationBegin = segment.duration_begin ?? 0
          const durationEnd = segment.duration_end ?? 0
          return durationBegin < currentTime && currentTime < durationEnd
        })
        // 如果筛选结果为空或不存在，则返回原始列表
        return filteredList?.length ? filteredList : item.card?.card_segment_list
      })()
      : item.card?.card_segment_list
  // console.log('item list = ', JSON.stringify(item.card?.card_segment_list))
  // console.log('card_segment_list = ', JSON.stringify(card_segment_list))

  // 修改状态变量，存储渐变需要的颜色值
  const [gradientColors, setGradientColors] = useState({
    topLeft: 'rgba(0, 0, 0, 0.5)',
    bottomRight: 'rgba(0, 0, 0, 0.5)'
  })

  // 提取playerId和isPlaying变量到状态中
  const cardId = item?.card?.id.toString() || ''
  const [playerId, setPlayerId] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [cardSubTitle, setCardSubTitle] = useState('')
  // 添加trackId状态变量，用于记录当前播放的track_id
  const [trackId, setTrackId] = useState('')
  const [albumCover, setAlbumCover] = useState('')

  // 添加一个标记来跟踪组件是否已卸载
  const isMounted = useRef(true);

  // 在组件卸载时更新标记
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  // 监听cardId的变化，更新playerId状态
  useEffect(() => {
    if (cardId && isMounted.current) {
      setPlayerId(cardId)
    }
  }, [cardId])

  // 用useMemo包裹playStatus.state和playStatus.mediaInfo，减少无谓刷新
  const playState = React.useMemo(() => playStatus.state, [playStatus.state])
  const playMediaInfo = React.useMemo(() => playStatus.mediaInfo, [playStatus.mediaInfo])

  // 监听播放状态和媒体信息变化，更新isPlaying状态
  useEffect(() => {
    if (!isMounted.current) return;

    if (item.type === BannerCardType.CARD) {
      if (playMediaInfo?.card_id !== playerId) {
        // 当card_id不匹配时，设置为非播放状态
        if (isPlaying) {
          setIsPlaying(false)
        }
      } else {
        // 当card_id匹配时，根据播放状态设置isPlaying
        if (playState === PlaybackState.STATE_PLAYING && !isPlaying) {
          setIsPlaying(true)
        } else if (playState === PlaybackState.STATE_PAUSED && isPlaying) {
          setIsPlaying(false)
        }
      }
    } else if (item.type === BannerCardType.AI_RADIO) {
      if (playMediaInfo?.radio_id === item.ai_radio_info?.radio_id.toString()) {
        setIsPlaying(playState === PlaybackState.STATE_PLAYING)
      } else {
        setIsPlaying(false)
      }
    }
  }, [playState, playMediaInfo, playerId, isPlaying, item.type, item.ai_radio_info?.radio_id])

  // 更新副标题
  useEffect(() => {
    if (!isMounted.current) return;

    if (item.type === BannerCardType.CARD) {
      if (playMediaInfo?.title && playMediaInfo?.card_id === item.card?.id.toString()) {
        // 检查track_id是否有变化
        if (trackId !== playMediaInfo?.track_id) {
          // 更新trackId
          setTrackId(playMediaInfo?.track_id || '')
          // 更新cardSubTitle为新的mediaInfo.title
          setCardSubTitle(playMediaInfo.title)
          setAlbumCover(playMediaInfo.cover)
        } else if (cardSubTitle === '') {
          // 如果cardSubTitle为空，则设置为当前播放的title
          setCardSubTitle(playMediaInfo.title)
          setAlbumCover(playMediaInfo.cover)
        }
      } else if (item.track) {
        setCardSubTitle(item.track.title)
        setAlbumCover(item.track?.image?.url)
      }
    } else if (item.type === BannerCardType.AI_RADIO) {
      if (item.ai_radio_info) {
        if (playMediaInfo?.radio_id === item.ai_radio_info?.radio_id.toString()) {
          setCardSubTitle(playMediaInfo.title)
        } else {
          setCardSubTitle(item.ai_radio_info.sub_title)
        }
        setAlbumCover(item.ai_radio_info.cover)
      }
    } else if (item.type === BannerCardType.AI_RADIO_LIST) {
      setAlbumCover(item?.ai_radio_entry?.bg_image || item.image || '')
    }
  }, [item, playMediaInfo, trackId, cardSubTitle])

  // useEffect(() => {
  //   if (!isMounted.current || !albumCover) return;

  //   getItemBackgroundColor(albumCover).then((res) => {
  //     if (isMounted.current) {
  //       setGradientColors({
  //         topLeft: res.topLeft,
  //         bottomRight: res.bottomRight
  //       })
  //     }
  //   })
  // }, [albumCover])

  useEffect(() => {
    if (!isMounted.current || !item) return;
    getItemBackgroundColor(item?.img || '').then((res) => {
      if (isMounted.current) {
        setGradientColors({
          topLeft: res.topLeft,
          bottomRight: res.bottomRight
        })
      }
    })
  }, [item])


  const handlePressPlayIcon = useCallback(() => {
    console.log('handlePressPlayIcon item.type = ', item.type)
    if (item.type === BannerCardType.AI_RADIO) {
      if (playMediaInfo?.radio_id === item.ai_radio_info?.radio_id.toString()) {
        if (isPlaying) {
          // 如果正在播放，则暂停
          NativeRNAudioPlayer.pause()
        } else {
          NativeRNAudioPlayer.play()
        }
      } else {
        if (item.ai_radio_info?.radio_id) {
          updateCurrentRadioType(item.ai_radio_info.type)
          loadEpisodeListInfo(item.ai_radio_info?.radio_id.toString())
        }
      }
    }
  }, [item.type, isPlaying])

  const handleClickCard = () => {
    eventReport.recommendBannerClick({
      cardId: item?.card?.id.toString() || 'unknown',
      cardName: item?.card?.card_title || 'unknown',
      card_subtitle: cardSubTitle || 'unknown',
      isplay: isPlaying ? 'true' : 'false',
      card_type: item.type.toString() || '',
      positionNew: index.toString() || 'unknown',
    })
  }

  // jump_type： track声音、album专辑、content_pool内容池、listen听单、url
  const handlePressCardJump = useCallback(() => {
    const { jump_type, jump_value = '', title } = item
    switch (jump_type) {
      case 'track':
        // 不支持（播放声音需要专辑id和声音id两个参数）
        break;
      case 'album':
        navigation.navigate('AlbumDetailPage', {
          title: '',
          albumId: Number(jump_value)
        })
        eventNewReport.recommendPageItemClick({ cardId: moduleId, cardName: moduleName, albumName: title, albumId: safetyToString(jump_value), jumpType: jump_type })
        break;
      case 'listen':
        navigation.navigate('SceneListPage', {
          sceneName: title,
          sceneId: safetyToString(jump_value)
        })
        eventNewReport.recommendPageItemClick({ cardId: moduleId, cardName: moduleName, contentName: title, contentId: safetyToString(jump_value), jumpType: jump_type })
        break;
      case 'content_pool':
        navigation.navigate('SceneListPage', {
          sceneName: title,
          sceneId: safetyToString(jump_value),
          isContentPool: true
        })
        eventNewReport.recommendPageItemClick({ cardId: moduleId, cardName: moduleName, contentName: title, contentId: safetyToString(jump_value), jumpType: jump_type })
        break;
      case 'url':
        navigation.navigate('WebViewPage', {
          title: title,
          sourceURL: jump_value,
        })
        eventNewReport.recommendPageItemClick({ cardId: moduleId, cardName: moduleName, activityName: title, url: safetyToString(jump_value), jumpType: jump_type })
        break;
      default:
        break;
    }


    // let link
    // console.log('handlePressCardJump card_id = ', item?.card?.id, 'item.type = ', item)
    // handleClickCard()
    // if (item.type === BannerCardType.CARD) {
    //   if (card_segment_list) {
    //     // 特殊逻辑
    //     if (card_segment_list[0]?.is_secondary_page !== 1) {
    //       // 没有二级页，后续不跳转
    //       if (card_segment_list[0]?.is_one_key_play === 1) {
    //         // 只有在不是播放状态时才执行播放操作
    //         if (!isPlaying) {
    //           // 没有二级页，可点播，那么有播放按钮，点击可播放
    //           NativeRNAudioPlayer.playCard(String(item?.card?.id))
    //         }
    //         navigation.navigate('PlayPage', { cardId: item?.card?.id.toString() })
    //       }
    //       return
    //     }

    //     const title = card_segment_list[0].card_title
    //     const id = card_segment_list[0].id
    //     const cardid = card_segment_list[0].card_id ?? 0
    //     if (card_segment_list[0].content_type === 6) {
    //       // 单个专辑
    //       const albumId = card_segment_list[0].content_id
    //       const play_source = card_segment_list[0].play_source
    //       link = `tingcar://open?msg_type=album&album_id=${albumId}&play_source=${play_source}`
    //     } else {
    //       // 卡片
    //       // link = `tingcar://open?msg_type=card&title=${title}&cardid=${cardid}&cardSegmentId=${id}`
    //       // TODO:跳到rn二级页
    //       console.log('跳到rn二级页', {
    //         title,
    //         cardId: cardid,
    //         cardSegmentId: id,
    //       })
    //       navigation.navigate('AlbumListPage', {
    //         title,
    //         cardId: cardid,
    //         cardSegmentId: id,
    //       })
    //       return
    //     }
    //   }
    // } else if (item.type === BannerCardType.H5) {
    //   link = `tingcar://open?msg_type=h5&url=${item.link}`
    // } else if (item.type === BannerCardType.PAID_GUIDE) {
    //   link = `tingcar://open?msg_type=sku&product_id=${item.item_id
    //     }&source=${'banner'}`
    // } else if (
    //   item.type === BannerCardType.VIP_SVIP ||
    //   item.type === BannerCardType.CHILD_VIP
    // ) {
    //   const data =
    //     item.type === BannerCardType.VIP_SVIP
    //       ? 'type=main'
    //       : item.type === BannerCardType.CHILD_VIP
    //         ? 'type=child'
    //         : ''
    //   link = `tingcar://open?msg_type=purchase_dialog&extra=${encodeURIComponent(
    //     data,
    //   )}`
    // } else if (item.type === BannerCardType.LOGIN_GUIDE) {
    //   if (userInfo.detailInfo?.isLogin) {
    //     link = 'tingcar://open?msg_type=login'
    //   }
    // } else if (item.type === BannerCardType.CHANNEL_PAGE) {
    //   // 定位到该tab下
    //   // TODO:
    // } else if (item.type === BannerCardType.AI_RADIO) {
    //   // 定位到该tab下
    //   if (item.ai_radio_info) {
    //     console.log('item.ai_radio_info = ', item.ai_radio_info?.radio_id)
    //     NativeLog.d("ai_radio_info", "'item.ai_radio_info type: " + item.ai_radio_info.type)
    //     let radioType = ""
    //     if (item.ai_radio_info.type === 'my') {
    //       radioType = "subscribe"
    //     } else {
    //       radioType = "official"
    //     }
    //     updateCurrentRadioType(item.ai_radio_info.type)
    //     navigation.navigate('AIChannelPlayerPage', {
    //       source: PLAYER_SOURCE.RECOMMAND_BANNER,
    //       sourceRadioId: item.ai_radio_info?.radio_id.toString(),
    //       radioType: radioType
    //     })
    //     NativeLog.d("airadio_create", "'item.ai_radio_info: " + item.ai_radio_info.radio_id)
    //   } else {
    //     console.log('item.ai_radio_info = ', item.ai_radio_info)
    //   }
    // } else if (item.type === BannerCardType.AI_RADIO_LIST) {
    //   // 定位到该tab下
    //   // TODO:
    //   navigation.navigate('AIChannelListPage')
    // }
    // if (link) {
    //   NativePage.start(link)
    // }
  }, [item, card_segment_list, userInfo, navigation, isPlaying])

  const handleExpo = () => {
    const { jump_type, jump_value = '', title } = item
    switch (jump_type) {
      case 'track':
        // 不支持（播放声音需要专辑id和声音id两个参数）
        break;
      case 'album':
        eventNewReport.recommendPageItemExpo({ cardId: moduleId, cardName: moduleName, albumName: title, albumId: safetyToString(jump_value), jumpType: jump_type })
        break;
      case 'listen':
        eventNewReport.recommendPageItemExpo({ cardId: moduleId, cardName: moduleName, contentName: title, contentId: safetyToString(jump_value), jumpType: jump_type })
        break;
      case 'content_pool':
        eventNewReport.recommendPageItemExpo({ cardId: moduleId, cardName: moduleName, contentName: title, contentId: safetyToString(jump_value), jumpType: jump_type })
        break;
      case 'url':
        eventNewReport.recommendPageItemExpo({ cardId: moduleId, cardName: moduleName, activityName: title, url: safetyToString(jump_value), jumpType: jump_type })
        break;
      default:
        break;
    }
  }

  const renderBannerCardItem = () => {
    return (
      <Touch activeOpacity={1} onPress={handlePressCardJump} >
        <View
          onLayout={handleExpo}
          style={[
            styles.container,
            width ? { width } : null,
            style
          ]}>
          {/* 使用LinearGradient替换背景色 */}
          <LinearGradient
            colors={[gradientColors.topLeft, gradientColors.bottomRight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBackground}
          >
            <View style={styles.cardContent}>
              {/* 左上标题 */}
              <View style={styles.titleContainer}>
                <GlobalText
                  style={[styles.cardTitle, { color: theme.banner_card_common_title_color }]}
                  numberOfLines={1} ellipsizeMode='tail'>
                  {item.title}
                </GlobalText>

                <GlobalText
                  style={[styles.cardSubTitle, { color: theme.banner_card_common_sub_title_color }]}
                  numberOfLines={2} ellipsizeMode='tail'>
                  {item.subtitle}
                </GlobalText>

              </View>

              {/* 左下角播放/暂停按钮，去掉独立点击事件 */}
              {/* <View style={styles.playButtonContainer}>
                <Image
                  style={styles.playPauseIcon}
                  source={isPlaying ? banner_icon_pause : banner_icon_play}
                />
              </View> */}

              {/* 右下角封面遮罩 */}
              <Image
                style={styles.coverMask}
                source={banner_cover_mask}
                resizeMode="cover"
              />

              {/* 右下角封面图片 */}
              <View style={styles.coverContainer}>
                <Image
                  style={[styles.coverImage]}
                  source={{ uri: item.img }}
                  resizeMode="cover"
                />
              </View>
            </View>
          </LinearGradient>
        </View>
      </Touch>
    )
  }

  // 渲染AI电台卡片
  const renderAIRadioItem = () => {
    console.log('renderAIRadioItem isPlaying = ', isPlaying)
    return (
      <Touch activeOpacity={1} onPress={handlePressCardJump}>
        <View
          style={[
            styles.container,
            width ? { width } : null,
            style
          ]}>
          {/* 使用LinearGradient替换背景色 */}
          <LinearGradient
            colors={[gradientColors.topLeft, gradientColors.bottomRight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBackground}
          >
            <View style={styles.cardContent}>
              {/* 左上标题 */}
              <View style={styles.titleContainer}>
                <GlobalText
                  style={[styles.cardTitle, { color: theme.banner_card_common_title_color }]}
                  numberOfLines={1} ellipsizeMode='tail'>
                  {item.ai_radio_info?.title}
                </GlobalText>

                <GlobalText
                  style={[styles.cardSubTitle, { color: theme.banner_card_common_sub_title_color }]}
                  numberOfLines={1} ellipsizeMode='tail'>
                  {cardSubTitle}
                </GlobalText>

              </View>

              <Touch
                style={styles.playButtonContainer}
                activeOpacity={1}
                onPress={(e: any) => {
                  // 阻止事件冒泡到父组件
                  e.stopPropagation();
                  handlePressPlayIcon();
                }}>
                <Image
                  style={styles.playPauseIcon}
                  source={isPlaying ? banner_icon_pause : banner_icon_play}
                />
              </Touch>

              {/* 右下角封面遮罩 */}
              <Image
                style={[styles.coverMask]}
                source={banner_cover_mask}
                // source={{ uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' }}
                resizeMode="repeat"
              />

              {/* 右下角封面图片 */}
              <View style={styles.coverContainer}>
                <Image
                  style={styles.coverImage}
                  source={{ uri: item.ai_radio_info?.cover }}
                  resizeMode="contain"
                />
              </View>
            </View>
          </LinearGradient>
        </View>
      </Touch>
    )
    // } else {
    //   return null
    // }
  }


  // 渲染AI电台列表卡片
  const renderAIRadioListItem = () => {
    return (
      <Touch activeOpacity={1} onPress={handlePressCardJump}>
        <View
          style={[
            styles.container,
            width ? { width } : null,
            style
          ]}>
          {/* 使用LinearGradient替换背景色 */}
          <LinearGradient
            colors={['rgba(92, 119, 255, 1)', 'rgba(102, 178, 255, 1)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBackground}
          >
            <View style={styles.cardContent}>
              {/* 左上标题 */}
              <View style={styles.titleContainer}>
                <GlobalText
                  style={[styles.cardTitle, { color: theme.banner_card_common_title_color }]}
                  numberOfLines={1} ellipsizeMode='tail'>
                  {item.ai_radio_entry?.title}
                </GlobalText>

                <GlobalText
                  style={[styles.cardSubTitle, { color: theme.banner_card_common_sub_title_color }]}
                  numberOfLines={1} ellipsizeMode='tail'>
                  {item.ai_radio_entry?.sub_title}
                </GlobalText>

              </View>


              <Image
                style={styles.radioListButton}
                source={{ uri: item.ai_radio_entry?.btn_image }}
              />

              {/* 右下角封面图片 */}
              <View style={styles.aiRadioListImageContainer}>
                <Image
                  style={styles.aiRadioListCoverImage}
                  // resizeMode="cover"
                  source={{ uri: item.ai_radio_entry?.bg_image }}
                />
              </View>
            </View>
          </LinearGradient>
        </View>
      </Touch>
    )
    // } else {
    //   return null
    // }
  }

  const renderBannerImageItem = () => {
    // const imgCover =
    //   item.type === BannerCardType.CARD
    //     ? card_segment_list && card_segment_list.length > 0 && card_segment_list[0].middle_cover
    //     : item.type === BannerCardType.PAID_GUIDE ||
    //       item.type === BannerCardType.LOGIN_GUIDE ||
    //       item.type === BannerCardType.H5 ||
    //       item.type === BannerCardType.CHANNEL_PAGE
    //       ? item.image
    //       : "https://imagev2.xmcdn.com/storages/07b1-audiofreehighqps/78/C7/GAqh9sAL3PLqABAAAAOc7K0V.png"
    const imgCover = item.img || 'https://imagev2.xmcdn.com/storages/07b1-audiofreehighqps/78/C7/GAqh9sAL3PLqABAAAAOc7K0V.png'
    if (!imgCover) return null
    return (
      <Touch activeOpacity={1} onPress={handlePressCardJump}>
        <View style={[
          styles.container,
          width ? { width } : null,
          style
        ]}>
          <Image
            resizeMode={'stretch'}
            style={[
              styles.cardCover,
              width ? { width } : null,
            ]}
            source={{ uri: imgCover }}
          />
        </View>
      </Touch>
    )
  }

  const renderBannerVipItem = () => {
    return (
      <Touch activeOpacity={1} onPress={handlePressCardJump}>
        <View style={[
          styles.container,
          width ? { width } : null,
          style
        ]}>
          <LinearGradient
            colors={
              userInfo.detailInfo?.isVip ||
                userInfo.detailInfo?.isMasterClassVip
                ? ['#FDF3EC', '#FEE6E2']
                : [theme.banner_card_bg_color, theme.banner_card_bg_color]
            }
            style={styles.innerContent}>
            {userInfo.detailInfo?.isVip ||
              userInfo.detailInfo?.isMasterClassVip ? (
              <Image style={styles.innerBg} source={banner_vip_bg} />
            ) : null}
            <View
              style={[
                styles.userCoverWrapper,
                userInfo.detailInfo?.imgUrl ? {} : { borderWidth: 0 },
              ]}>
              {userInfo.detailInfo?.imgUrl ? (
                <Image
                  style={styles.userCover}
                  source={{ uri: userInfo.detailInfo?.imgUrl }}
                />
              ) : (
                <Image
                  style={styles.defaultUserCover}
                  source={img_default_user_cover}
                />
              )}
            </View>
            <View style={styles.userInfoWrapper}>
              {userInfo.detailInfo?.isLogin ? (
                <GlobalText
                  style={[
                    styles.title,
                    {
                      color:
                        userInfo.detailInfo.isVip ||
                          userInfo.detailInfo.isMasterClassVip
                          ? theme.banner_card_vip_title_color
                          : theme.banner_card_common_title_color,
                    },
                  ]}
                  numberOfLines={1}>
                  {userInfo.detailInfo?.nickName}
                </GlobalText>
              ) : null}
              <GlobalText
                style={[
                  styles.subTitle,
                  {
                    color:
                      userInfo.detailInfo?.isVip ||
                        userInfo.detailInfo?.isMasterClassVip
                        ? theme.banner_card_vip_sub_title_color
                        : theme.banner_card_common_sub_title_color,
                  },
                ]}
                numberOfLines={1}>
                {userInfo.detailInfo?.isLogin
                  ? !userInfo.detailInfo.isVip &&
                    !userInfo.detailInfo.isMasterClassVip
                    ? '开通会员畅听IP好书'
                    : '抢先畅听海量专辑'
                  : '登录即可同步历史和订阅记录'}
              </GlobalText>
              {userInfo.detailInfo?.isLogin ? (
                !userInfo.detailInfo.isVip &&
                  !userInfo.detailInfo.isMasterClassVip ? (
                  <View style={[styles.button, { backgroundColor: '#444444' }]}>
                    <GlobalText style={styles.buttonLabel}>开通会员</GlobalText>
                  </View>
                ) : (
                  <View style={styles.button}>
                    <GlobalText style={styles.buttonLabel}>续费会员</GlobalText>
                  </View>
                )
              ) : (
                <View style={[styles.button, { backgroundColor: '#FF4444' }]}>
                  <GlobalText style={styles.buttonLabel}>立即登录</GlobalText>
                </View>
              )}
            </View>
            <Image
              style={styles.svipTagIcon}
              source={
                userInfo.detailInfo?.isMasterClassVip
                  ? banner_tag_svip
                  : banner_tag_svip_no
              }
            />
            <Image
              style={styles.vipTagIcon}
              source={
                userInfo.detailInfo?.isVip ? banner_tag_vip : banner_tag_vip_no
              }
            />
          </LinearGradient>
        </View>
      </Touch>
    )
  }
  const renderBannerChildVipItem = () => {
    return (
      <Touch activeOpacity={1} onPress={handlePressCardJump}>
        <View style={[
          styles.container,
          width ? { width } : null,
          style
        ]}>
          <LinearGradient
            colors={
              userInfo.detailInfo?.isChildVip
                ? ['#FFFAE1', '#FFF1AB']
                : [theme.banner_card_bg_color, theme.banner_card_bg_color]
            }
            style={styles.innerContent}>
            <View
              style={[
                styles.userCoverWrapper,
                userInfo.detailInfo?.imgUrl ? {} : { borderWidth: 0 },
              ]}>
              {userInfo.detailInfo?.imgUrl ? (
                <Image
                  style={styles.userCover}
                  source={{ uri: userInfo.detailInfo?.imgUrl }}
                />
              ) : (
                <Image
                  style={styles.defaultUserCover}
                  source={img_default_user_cover}
                />
              )}
            </View>
            <View style={styles.userInfoWrapper}>
              {userInfo.detailInfo?.isLogin ? (
                <GlobalText
                  style={[
                    styles.title,
                    {
                      color: userInfo.detailInfo.isChildVip
                        ? theme.banner_card_vip_title_color
                        : theme.banner_card_common_title_color,
                    },
                  ]}
                  numberOfLines={1}>
                  {userInfo.detailInfo?.nickName}
                </GlobalText>
              ) : null}
              <GlobalText
                style={[
                  styles.subTitle,
                  {
                    color: userInfo.detailInfo?.isChildVip
                      ? theme.banner_card_vip_sub_title_color
                      : theme.banner_card_common_sub_title_color,
                  },
                ]}
                numberOfLines={1}>
                {userInfo.detailInfo?.isLogin
                  ? !userInfo.detailInfo.isVip &&
                    !userInfo.detailInfo.isMasterClassVip
                    ? '开通儿童会员畅听IP好书'
                    : '抢先畅听海量专辑'
                  : '登录即可同步历史和订阅记录'}
              </GlobalText>
              {userInfo.detailInfo?.isLogin ? (
                !userInfo.detailInfo.isChildVip ? (
                  <View style={[styles.button, { backgroundColor: '#444444' }]}>
                    <GlobalText style={styles.buttonLabel}>开通会员</GlobalText>
                  </View>
                ) : (
                  <View style={[styles.button, { backgroundColor: '#FFC354' }]}>
                    <GlobalText style={[styles.buttonLabel, { color: '#523400' }]}>
                      续费会员
                    </GlobalText>
                  </View>
                )
              ) : (
                <View style={[styles.button, { backgroundColor: '#FF4444' }]}>
                  <GlobalText style={styles.buttonLabel}>立即登录</GlobalText>
                </View>
              )}
            </View>
            <Image
              style={styles.childVipTagIcon}
              source={
                userInfo.detailInfo?.isChildVip
                  ? banner_tag_child_vip
                  : banner_tag_child_vip_no
              }
            />
          </LinearGradient>
        </View>
      </Touch>
    )
  }

  return renderBannerCardItem()

  // if (
  //   item.type === BannerCardType.CARD &&
  //   card_segment_list &&
  //   card_segment_list[0]?.is_one_key_play === 1
  // ) {
  //   return renderBannerCardItem()
  // } else if (
  //   item.type === BannerCardType.CARD ||
  //   item.type === BannerCardType.PAID_GUIDE ||
  //   item.type === BannerCardType.LOGIN_GUIDE ||
  //   item.type === BannerCardType.H5 ||
  //   item.type === BannerCardType.CHANNEL_PAGE
  // ) {
  //   return renderBannerImageItem()
  // } else if (item.type === BannerCardType.VIP_SVIP) {
  //   return renderBannerVipItem()
  // } else if (item.type === BannerCardType.CHILD_VIP) {
  //   return renderBannerChildVipItem()
  // } else if (item.type === BannerCardType.AI_RADIO) {
  //   return renderAIRadioItem()
  // } else if (item.type === BannerCardType.AI_RADIO_LIST) {
  //   return renderAIRadioListItem()
  // } else {
  //   return null
  // }
}

const styles = StyleSheet.create({
  container: {
    // width: xmCarUIEle(587),
    height: xmCarUIEle(220),
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
    position: 'relative',
  },
  cardCover: {
    height: xmCarUIEle(220),
  },
  innerContent: {
    width: '100%',
    height: '100%',
    paddingHorizontal: xmCarUIHSpace(40),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  innerBg: {
    width: xmCarUIEle(237),
    height: xmCarUIEle(229),
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
  userCoverWrapper: {
    borderRadius: xmCarUIEle(100),
    borderWidth: xmCarUIEle(6),
    borderColor: '#F09068',
    overflow: 'hidden',
    marginRight: xmCarUIHSpace(31),
  },
  userCover: {
    width: xmCarUIEle(123),
    height: xmCarUIEle(123),
    borderRadius: xmCarUIEle(100),
  },
  defaultUserCover: {
    width: xmCarUIEle(135),
    height: xmCarUIEle(135),
    borderRadius: xmCarUIEle(100),
  },
  userInfoWrapper: { flex: 1, paddingTop: xmCarUIVSpace(19) },
  title: {
    fontSize: xmCarUIEle(32),
    color: '#461717',
    fontWeight: '600',
    marginBottom: xmCarUIVSpace(20),
  },
  subTitle: {
    fontSize: xmCarUIEle(24),
    lineHeight: xmCarUIEle(30),
    marginBottom: xmCarUIVSpace(20),
  },
  button: {
    alignSelf: 'flex-start',
    width: xmCarUIEle(126),
    height: xmCarUIEle(41),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF977B',
    borderRadius: xmCarUIEle(40),
  },
  buttonLabel: {
    fontSize: xmCarUIEle(22),
    color: '#FFFFFF',
  },
  vipTagIcon: {
    width: xmCarUIEle(82),
    height: xmCarUIEle(39),
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
  },

  svipTagIcon: {
    width: xmCarUIEle(100),
    height: xmCarUIEle(39),
    position: 'absolute',
    top: 0,
    left: xmCarUIHSpace(61),
    zIndex: 10,
  },
  childVipTagIcon: {
    width: xmCarUIEle(136),
    height: xmCarUIEle(39),
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
  },
  // 卡片内容布局
  cardContent: {
    flex: 1,
    position: 'relative',
    width: '100%',
    height: '100%',
    padding: xmCarUIEle(24),
  },
  // 标题容器
  titleContainer: {
  },
  // 卡片标题
  cardTitle: {
    fontSize: xmCarUIFont(32),
    lineHeight: xmCarUIFont(46),
    paddingRight: xmCarUIHSpace(2), // 考虑到图片宽度(122)+右侧间距(20)+所需额外间距(20)
    overflow: 'hidden',
    fontWeight: '600',
    color: 'white', // 将在使用时动态设置为theme.module_title_color
    marginBottom: xmCarUIVSpace(8),
  },
  // 卡片副标题
  cardSubTitle: {
    fontSize: xmCarUIFont(24),
    lineHeight: xmCarUIFont(34),
    color: 'rgba(255, 255, 255, 0.8)', // 将在使用时动态设置theme的相关颜色
    // paddingRight: xmCarUIHSpace(140), // 考虑到图片宽度(122)+右侧间距(20)+所需额外间距(20)
    marginRight: xmCarUIHSpace(140),
    overflow: 'hidden',
  },
  // 播放按钮容器
  playButtonContainer: {
    position: 'absolute',
    left: xmCarUIHSpace(24),
    bottom: xmCarUIVSpace(32),
    zIndex: 10,
  },
  // 播放/暂停图标
  playPauseIcon: {
    width: xmCarUIEle(40),
    height: xmCarUIEle(40),
  },
  // 电台列表按钮
  radioListButton: {
    width: xmCarUIEle(120),
    height: xmCarUIEle(44),
    position: 'absolute',
    left: xmCarUIHSpace(24),
    bottom: xmCarUIVSpace(30),
    // backgroundColor: 'red',
  },
  // 电台列表图片容器
  aiRadioListImageContainer: {
    position: 'absolute',
    top: xmCarUIEle(0),
    right: xmCarUIEle(0),
    bottom: xmCarUIVSpace(0),
    width: '100%',
    borderRadius: xmCarUIEle(6),

    // overflow: 'hidden',
  },
  // 封面图片
  aiRadioListCoverImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'stretch',
  },
  // 封面容器
  coverContainer: {
    position: 'absolute',
    right: xmCarUIEle(28),
    bottom: xmCarUIVSpace(20),
    width: xmCarUIEle(120),
    height: xmCarUIEle(120),
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
    zIndex: 2, // 添加zIndex确保封面图片显示在最上层
  },
  // 封面图片
  coverImage: {
    width: '100%',
    height: '100%',
  },
  // 封面遮罩
  coverMask: {
    position: 'absolute',
    bottom: xmCarUIEle(0),
    right: xmCarUIEle(0),
    width: xmCarUIEle(176),
    height: xmCarUIEle(80),
    zIndex: 1, // 添加zIndex确保遮罩显示在封面图片后面
  },
  gradientBackground: {
    width: '100%',
    height: '100%',
  },
})

export default memo(BannerItem, isEqual)
