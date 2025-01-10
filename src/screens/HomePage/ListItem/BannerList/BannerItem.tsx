import { Image, NativeModules, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import LinearGradient from 'react-native-linear-gradient'
import { BannerCardType, BannerItemData } from '../../../../types/tabContent'
import { xmUIEle, xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import { FastImage, Touch } from '@xmly/rn-components'
import useApp from '../../../../hooks/useApp'
import banner_tag_vip from '../../../../appImages/banner_tag_vip'
import banner_tag_vip_no from '../../../../appImages/banner_tag_vip_no'
import banner_tag_svip from '../../../../appImages/banner_tag_svip'
import banner_tag_svip_no from '../../../../appImages/banner_tag_svip_no'
import banner_tag_child_vip from '../../../../appImages/banner_tag_child_vip'
import banner_tag_child_vip_no from '../../../../appImages/banner_tag_child_vip_no'
import banner_vip_bg from '../../../../appImages/banner_vip_bg'
import img_default_user_cover from '../../../../appImages/img_default_user_cover'

type Props = {
  item: BannerItemData
  index: number
}

const BannerItem = ({ item, index }: Props) => {
  const { userInfo } = useApp()

  const handlePressJump = () => {
    let link
    let card_segment_list =
      item.type === BannerCardType.CARD
        ? item.card?.card_segment_list.filter((segment) => {
            const currentTime = Date.now()
            const durationBegin = segment.duration_begin ?? 0
            const durationEnd = segment.duration_end ?? 0

            return durationBegin < currentTime && currentTime < durationEnd
          })
        : item.card?.card_segment_list

    if (item.type === BannerCardType.CARD) {
      if (card_segment_list) {
        const title = card_segment_list[0].card_title
        const id = card_segment_list[0].id
        const cardid = card_segment_list[0].card_id ?? 0
        if (card_segment_list[0].content_type === 6) {
          // 单个专辑
          const albumId = item.card?.card_segment_list[0].content_id
          const play_source = item.card?.card_segment_list[0].play_source
          link = `tingcar://open?msg_type=album&album_id=${albumId}&play_source=${play_source}`

          // TODO:特殊逻辑待处理
          // if (item.card?.card_segment_list[0]?.is_secondary_page != 1) {
          //   // 没有二级页，后续不跳转
          //   if (item.card?.card_segment_list[0]?.is_one_key_play == 1) {
          //     // 没有二级页，可点播，那么有播放按钮，点击可播放
          //     // playPause(item)
          //   }
          //   return
          // }
        } else {
          // 卡片
          link = `tingcar://open?msg_type=card&title=${title}&cardid=${cardid}&cardSegmentId=${id}`
        }
      }
    } else if (item.type === BannerCardType.H5) {
      link = `tingcar://open?msg_type=h5&url=${item.link}`
    } else if (item.type === BannerCardType.PAID_GUIDE) {
      link = `tingcar://open?msg_type=sku&product_id=${
        item.item_id
      }&source=${'banner'}`
    } else if (
      item.type === BannerCardType.VIP_SVIP ||
      item.type === BannerCardType.CHILD_VIP
    ) {
      const data =
        item.type === BannerCardType.VIP_SVIP
          ? 'type=main'
          : item.type === BannerCardType.CHILD_VIP
          ? 'type=child'
          : ''
      link = `tingcar://open?msg_type=purchase_dialog&extra=${encodeURIComponent(
        data,
      )}`
    }
    if (link) {
      NativeModules.Page.start(link)
    }
  }

  const imgCover =
    item.type === BannerCardType.CARD
      ? item.card?.card_segment_list[0]?.middle_cover
      : item.type === BannerCardType.PAID_GUIDE ||
        item.type === BannerCardType.LOGIN_GUIDE ||
        item.type === BannerCardType.H5 ||
        item.type === BannerCardType.CHANNEL_PAGE
      ? item.image
      : null

  const renderBannerVipItem = () => {
    return (
      <Touch activeOpacity={1} onPress={handlePressJump}>
        <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
          <LinearGradient
            colors={
              userInfo.detailInfo?.isVip ||
              userInfo.detailInfo?.isMasterClassVip
                ? ['#FDF3EC', '#FEE6E2']
                : ['rgba(255, 255, 255, 0.7)', 'rgba(255, 255, 255, 0.7)']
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
                <Text style={styles.title} numberOfLines={1}>
                  {userInfo.detailInfo?.nickName}
                </Text>
              ) : null}
              <Text style={styles.subTitle} numberOfLines={1}>
                {userInfo.detailInfo?.isLogin
                  ? !userInfo.detailInfo.isVip &&
                    !userInfo.detailInfo.isMasterClassVip
                    ? '开通会员畅听IP好书'
                    : '抢先畅听海量专辑'
                  : '登录即可同步历史和订阅记录'}
              </Text>
              {userInfo.detailInfo?.isLogin ? (
                !userInfo.detailInfo.isVip &&
                !userInfo.detailInfo.isMasterClassVip ? (
                  <View style={[styles.button, { backgroundColor: '#444444' }]}>
                    <Text style={styles.buttonLabel}>开通会员</Text>
                  </View>
                ) : (
                  <View style={styles.button}>
                    <Text style={styles.buttonLabel}>续费会员</Text>
                  </View>
                )
              ) : (
                <View style={[styles.button, { backgroundColor: '#FF4444' }]}>
                  <Text style={styles.buttonLabel}>去登录</Text>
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
      <Touch activeOpacity={1} onPress={handlePressJump}>
        <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
          <LinearGradient
            colors={
              userInfo.detailInfo?.isChildVip
                ? ['#FFFAE1', '#FFF1AB']
                : ['rgba(255, 255, 255, 0.7)', 'rgba(255, 255, 255, 0.7)']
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
                <Text style={styles.title} numberOfLines={1}>
                  {userInfo.detailInfo?.nickName}
                </Text>
              ) : null}
              <Text style={styles.subTitle} numberOfLines={1}>
                {userInfo.detailInfo?.isLogin
                  ? !userInfo.detailInfo.isVip &&
                    !userInfo.detailInfo.isMasterClassVip
                    ? '开通儿童会员畅听IP好书'
                    : '抢先畅听海量专辑'
                  : '登录即可同步历史和订阅记录'}
              </Text>
              {userInfo.detailInfo?.isLogin ? (
                !userInfo.detailInfo.isChildVip ? (
                  <View style={[styles.button, { backgroundColor: '#444444' }]}>
                    <Text style={styles.buttonLabel}>开通会员</Text>
                  </View>
                ) : (
                  <View style={[styles.button, { backgroundColor: '#FFC354' }]}>
                    <Text style={[styles.buttonLabel, { color: '#523400' }]}>
                      续费会员
                    </Text>
                  </View>
                )
              ) : (
                <View style={[styles.button, { backgroundColor: '#FF4444' }]}>
                  <Text style={styles.buttonLabel}>去登录</Text>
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

  if (
    item.type === BannerCardType.CARD ||
    item.type === BannerCardType.PAID_GUIDE ||
    // item.type === BannerCardType.LOGIN_GUIDE ||
    item.type === BannerCardType.H5
    // ||
    // item.type === BannerCardType.CHANNEL_PAGE
  ) {
    if (!imgCover) return null
    return (
      <Touch activeOpacity={1} onPress={handlePressJump}>
        <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
          <Image
            resizeMode={'stretch'}
            style={styles.cardCover}
            source={{ uri: imgCover }}
          />
          {/* <FastImage
            resizeMode={'stretch'}
            style={styles.cardCover}
            source={{ uri: imgCover }}
            imgWidth={xmUIEle(587)}
            imgHeight={xmUIEle(249)}
          /> */}
        </View>
      </Touch>
    )
  } else if (item.type === BannerCardType.VIP_SVIP) {
    return renderBannerVipItem()
  } else if (item.type === BannerCardType.CHILD_VIP) {
    return renderBannerChildVipItem()
  } else {
    return null
  }
}

export default BannerItem

const styles = StyleSheet.create({
  container: {
    width: xmUIEle(587),
    height: xmUIEle(249),
    borderRadius: xmUIEle(16),
    overflow: 'hidden',
    marginLeft: xmUIEle(27),
    position: 'relative',
  },
  cardCover: {
    width: xmUIEle(587),
    height: xmUIEle(249),
  },
  innerContent: {
    width: xmUIEle(587),
    height: xmUIEle(249),
    paddingHorizontal: xmUIHSpace(40),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  innerBg: {
    width: xmUIEle(237),
    height: xmUIEle(229),
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
  userCoverWrapper: {
    borderRadius: xmUIEle(100),
    borderWidth: xmUIEle(6),
    borderColor: '#F09068',
    overflow: 'hidden',
    marginRight: xmUIHSpace(31),
  },
  userCover: {
    width: xmUIEle(123),
    height: xmUIEle(123),
    borderRadius: xmUIEle(100),
  },
  defaultUserCover: {
    width: xmUIEle(135),
    height: xmUIEle(135),
    borderRadius: xmUIEle(100),
  },
  userInfoWrapper: { flex: 1, paddingTop: xmUIVSpace(19) },
  title: {
    fontFamily: 'HarmonyOS_Sans_SC',
    fontSize: xmUIEle(34),
    color: '#461717',
    fontWeight: '500',
    marginBottom: xmUIVSpace(20),
  },
  subTitle: {
    fontFamily: 'HarmonyOS_Sans_SC',
    fontSize: xmUIEle(26),
    lineHeight: xmUIEle(30),
    color: 'rgba(70, 23, 23, 0.8)',
    marginBottom: xmUIVSpace(20),
  },
  button: {
    alignSelf: 'flex-start',
    width: xmUIEle(126),
    height: xmUIEle(41),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF977B',
    borderRadius: xmUIEle(40),
  },
  buttonLabel: {
    fontFamily: 'HarmonyOS_Sans_SC',
    fontSize: xmUIEle(22),
    color: '#FFFFFF',
  },
  vipTagIcon: {
    width: xmUIEle(82),
    height: xmUIEle(39),
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
  },

  svipTagIcon: {
    width: xmUIEle(100),
    height: xmUIEle(39),
    position: 'absolute',
    top: 0,
    left: xmUIHSpace(61),
    zIndex: 10,
  },
  childVipTagIcon: {
    width: xmUIEle(136),
    height: xmUIEle(39),
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
  },
})
