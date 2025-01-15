import { Image, View, Text, StyleSheet, NativeModules } from 'react-native'
import React, { memo, useContext } from 'react'
import { FastImage, Touch } from '@xmly/rn-components'
import {
  xmUIEle,
  xmUIFont,
  xmUIHSpace,
  xmUIVSpace,
} from '../../../../utils/bigScreen'
import icon_vip from '../../../../appImages/icon_vip'
import icon_child_vip from '../../../../appImages/icon_child_vip'
import icon_svip from '../../../../appImages/icon_svip'
import bg_my_tab_info from '../../../../appImages/bg_my_tab_info'
import icon_my_tab_play from '../../../../appImages/icon_my_tab_play'
import icon_yigou from '../../../../appImages/icon_yigou'
import icon_yigou_dark from '../../../../appImages/icon_yigou_dark'
import icon_settings from '../../../../appImages/icon_settings'
import icon_settings_dark from '../../../../appImages/icon_settings_dark'
import img_user_cover from '../../../../appImages/img_user_cover'
import { ThemeContext } from '../../../../context/themeContext'
import useApp from '../../../../hooks/useApp'
import eventReport from '../../../../eventReport'
import isEqual from 'lodash.isequal'

type Props = {
  data: any
}

const MyTabHeader = (props: Props) => {
  const theme = useContext(ThemeContext)
  const { isDarkMode, userInfo } = useApp()

  const handlePressUserInfo = () => {
    if (!userInfo?.detailInfo?.isLogin) {
      // 登录
      NativeModules.Page.start('tingcar://open?msg_type=login')
    } else {
      NativeModules.Page.start('tingcar://open?msg_type=vip_info_dialog')
    }
    eventReport.myPageAvatarClick()
  }

  const handleButton = () => {
    NativeModules.Page.start(
      `tingcar://open?msg_type=purchase_dialog&extra=${''}`,
    )
    eventReport.myPageBuyVipClick({
      payStatus: !userInfo.detailInfo?.isVip ? '1' : '2',
    })
  }

  const handlePressPaid = () => {
    NativeModules.Page.start('tingcar://open?msg_type=my_purchase')
    eventReport.myPagePaidContentClick()
  }
  const handlePressSettings = () => {
    NativeModules.Page.start('tingcar://open?msg_type=setting')
    eventReport.myPageSettingsClick()
  }
  console.log({ userInfo })

  return (
    <View style={styles.container}>
      <Touch activeOpacity={1} onPress={handlePressUserInfo}>
        <View
          style={[
            styles.userInfoWrapper,
            { backgroundColor: theme.my_tab_info_bg_color },
          ]}>
          <Image style={styles.bgCover} source={bg_my_tab_info} />
          <View style={styles.coverWrapper}>
            <Image
              style={styles.cover}
              source={
                userInfo.detailInfo?.imgUrl
                  ? { uri: userInfo.detailInfo?.imgUrl }
                  : img_user_cover
              }
            />
          </View>
          <View style={styles.infoWrapper}>
            <Text
              style={[styles.title, { color: theme.module_title_color }]}
              numberOfLines={1}>
              {userInfo.detailInfo?.nickName || '登录即可同步历史和订阅记录'}
            </Text>
            {userInfo.detailInfo?.isLogin ? (
              <View style={styles.tagWrapper}>
                <Image
                  style={[
                    styles.vipTagIcon,
                    {
                      tintColor: userInfo.detailInfo?.isVip
                        ? undefined
                        : '#AAB2B7',
                    },
                  ]}
                  source={icon_vip}
                />
                <View style={styles.separator} />
                <Image
                  style={[
                    styles.childVipTagIcon,
                    {
                      tintColor: userInfo.detailInfo?.isChildVip
                        ? undefined
                        : '#AAB2B7',
                    },
                  ]}
                  source={icon_child_vip}
                />
                <View style={styles.separator} />
                <Image
                  style={[
                    styles.sVipTagIcon,
                    {
                      tintColor: userInfo.detailInfo?.isMasterClassVip
                        ? undefined
                        : '#AAB2B7',
                    },
                  ]}
                  source={icon_svip}
                />
              </View>
            ) : null}
          </View>
          <Touch
            style={styles.infoButtonWrapper}
            activeOpacity={1}
            onPress={handleButton}>
            {userInfo.detailInfo?.isLogin ? (
              <View style={styles.infoButtonView}>
                <Text style={styles.buttonLabel}>购买会员</Text>
                <Image style={styles.iconPlay} source={icon_my_tab_play} />
              </View>
            ) : (
              <View style={styles.infoButtonView}>
                <Text style={styles.buttonLabel}>去登录</Text>
              </View>
            )}
          </Touch>
        </View>
      </Touch>
      <Touch activeOpacity={1} onPress={handlePressPaid}>
        <View
          style={[
            styles.toolButtonWrapper,
            { backgroundColor: theme.my_tab_tool_bg_color },
          ]}>
          <Image
            style={styles.toolIcon}
            source={isDarkMode ? icon_yigou_dark : icon_yigou}
          />
          <Text style={[styles.toolLabel, { color: theme.item_title_color }]}>
            我的已购
          </Text>
        </View>
      </Touch>
      <Touch activeOpacity={1} onPress={handlePressSettings}>
        <View
          style={[
            styles.toolButtonWrapper,
            { backgroundColor: theme.my_tab_tool_bg_color },
          ]}>
          <Image
            style={styles.toolIcon}
            source={isDarkMode ? icon_settings_dark : icon_settings}
          />
          <Text style={[styles.toolLabel, { color: theme.item_title_color }]}>
            设置
          </Text>
        </View>
      </Touch>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: xmUIHSpace(52),
    justifyContent: 'space-between',
    marginBottom: xmUIVSpace(60),
  },
  bgCover: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: xmUIEle(331),
    height: xmUIEle(234),
  },
  userInfoWrapper: {
    borderRadius: xmUIEle(12),
    flexDirection: 'row',
    width: xmUIEle(1155),
    height: xmUIEle(240),
    alignItems: 'center',
    paddingLeft: xmUIHSpace(32),
  },
  coverWrapper: {
    borderWidth: xmUIEle(3.5),
    borderColor: 'rgb(242, 243, 248)',
    borderRadius: xmUIEle(100),
    overflow: 'hidden',
  },
  cover: {
    margin: xmUIEle(2),
    width: xmUIEle(139),
    height: xmUIEle(139),
    borderRadius: xmUIEle(100),
    overflow: 'hidden',
    borderWidth: xmUIEle(2),
    borderColor: 'transparent',
  },
  infoWrapper: {
    marginLeft: xmUIHSpace(45),
  },
  title: {
    fontSize: xmUIFont(34),
    fontWeight: '500',
    fontFamily: 'HarmonyOS_Sans_SC',
    color: '#131313',
  },
  tagWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: xmUIVSpace(20),
  },
  vipTagIcon: {
    width: xmUIEle(99),
    height: xmUIEle(23),
  },
  childVipTagIcon: {
    width: xmUIEle(99),
    height: xmUIEle(23),
  },
  sVipTagIcon: {
    width: xmUIEle(115),
    height: xmUIEle(23),
  },
  separator: {
    width: xmUIEle(2),
    height: xmUIEle(15),
    backgroundColor: '#DCDCDC',
    marginHorizontal: xmUIHSpace(16),
  },
  infoButtonWrapper: {
    position: 'absolute',
    right: xmUIHSpace(164),
    top: xmUIVSpace(87),
  },
  infoButtonView: {
    width: xmUIEle(287),
    height: xmUIEle(76),
    backgroundColor: '#FF4444',
    borderRadius: xmUIEle(73),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: {
    fontSize: xmUIFont(28),
    fontWeight: '500',
    fontFamily: 'HarmonyOS_Sans_SC',
    color: '#FFFFFF',
  },
  iconPlay: {
    width: xmUIEle(19),
    height: xmUIEle(21),
    marginLeft: xmUIHSpace(13),
  },
  toolButtonWrapper: {
    width: xmUIEle(300),
    height: xmUIEle(240),
    borderRadius: xmUIEle(12),
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toolIcon: {
    width: xmUIEle(70),
    height: xmUIEle(70),
    marginBottom: xmUIVSpace(25),
  },
  toolLabel: {
    fontSize: xmUIFont(28),
    fontWeight: '500',
    fontFamily: 'HarmonyOS_Sans_SC',
  },
})

export default memo(MyTabHeader, isEqual)
