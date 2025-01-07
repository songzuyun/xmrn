import { Image, NativeModules, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import LinearGradient from 'react-native-linear-gradient'
import { BannerCardType, BannerItemData } from '../../../../types/tabContent'
import { xmUIEle, xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import { FastImage, Touch } from '@xmly/rn-components'
import banner_tag_vip from '../../../../appImages/banner_tag_vip'
import banner_tag_svip from '../../../../appImages/banner_tag_svip'
import banner_tag_child_vip from '../../../../appImages/banner_tag_child_vip'
import useApp from '../../../../hooks/useApp'

type Props = {
  item: BannerItemData
  index: number
}

const BannerItem = ({ item, index }: Props) => {
  const { userInfo } = useApp()

  const handlePressJump = () => {
    console.log(111, item.card?.card_segment_list[0]?.router)

    const link =
      item.type === BannerCardType.H5 ||
      item.type === BannerCardType.CHANNEL_PAGE
        ? item.link
        : null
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

  console.log({ imgCover })

  const renderBannerVipItem = () => {
    return (
      <Touch activeOpacity={1} onPress={handlePressJump}>
        <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
          <LinearGradient
            colors={['#FDF3EC', '#FEE6E2']}
            style={styles.innerContent}>
            <View style={styles.userCoverWrapper}>
              <Image
                style={styles.userCover}
                source={{ uri: userInfo.detailInfo?.imgUrl ?? '' }}
              />
            </View>
            <View style={styles.userInfoWrapper}>
              <Text style={styles.title} numberOfLines={1}>
                {userInfo.detailInfo?.nickName ?? '请登录'}
              </Text>
              <Text style={styles.subTitle} numberOfLines={1}>
                抢先畅听海量专辑
              </Text>
              <View style={styles.button}>
                <Text style={styles.buttonLabel}>续费会员</Text>
              </View>
            </View>
            <Image style={styles.svipTagIcon} source={banner_tag_svip} />
            <Image style={styles.vipTagIcon} source={banner_tag_vip} />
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
            colors={['#FFFAE1', '#FFF1AB']}
            style={styles.innerContent}>
            <View style={styles.userCoverWrapper}>
              <Image
                style={styles.userCover}
                source={{ uri: userInfo.detailInfo?.imgUrl ?? '' }}
              />
            </View>
            <View style={styles.userInfoWrapper}>
              <Text style={styles.title} numberOfLines={1}>
                {userInfo.detailInfo?.nickName ?? '请登录'}
              </Text>
              <Text style={styles.subTitle} numberOfLines={1}>
                抢先畅听海量专辑
              </Text>
              <View style={styles.childButton}>
                <Text style={styles.childButtonLabel}>续费会员</Text>
              </View>
            </View>
            <Image
              style={styles.childVipTagIcon}
              source={banner_tag_child_vip}
            />
          </LinearGradient>
        </View>
      </Touch>
    )
  }

  if (
    item.type === BannerCardType.CARD ||
    item.type === BannerCardType.PAID_GUIDE ||
    item.type === BannerCardType.LOGIN_GUIDE ||
    item.type === BannerCardType.H5 ||
    item.type === BannerCardType.CHANNEL_PAGE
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
    paddingHorizontal: xmUIHSpace(42),

    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userCoverWrapper: {
    borderRadius: xmUIEle(100),
    borderWidth: xmUIEle(6),
    borderColor: '#F09068',
    overflow: 'hidden',
    marginRight: xmUIHSpace(31.5),
  },
  userCover: {
    width: xmUIEle(123),
    height: xmUIEle(123),
    borderRadius: xmUIEle(100),
    backgroundColor: 'red',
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
    paddingHorizontal: xmUIHSpace(19),
    paddingVertical: xmUIVSpace(12),
    backgroundColor: '#FF977B',
    borderRadius: xmUIEle(40),
  },
  buttonLabel: {
    fontFamily: 'HarmonyOS_Sans_SC',
    fontSize: xmUIEle(22),
    color: '#FFFFFF',
  },
  childButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: xmUIHSpace(19),
    paddingVertical: xmUIVSpace(12),
    backgroundColor: '#FFC354',
    borderRadius: xmUIEle(40),
  },
  childButtonLabel: {
    fontFamily: 'HarmonyOS_Sans_SC',
    fontSize: xmUIEle(22),
    color: '#523400',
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
