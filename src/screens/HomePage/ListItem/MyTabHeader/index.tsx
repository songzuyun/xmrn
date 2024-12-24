import { Image, View, Text, StyleSheet } from 'react-native'
import React, { useContext } from 'react'
import { FastImage } from '@xmly/rn-components'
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
import { ThemeContext } from '../../../../context/themeContext'
import useApp from '../../../../hooks/useApp'

type Props = {
  data: any
}

const MyTabHeader = (props: Props) => {
  const cover = ''
  const theme = useContext(ThemeContext)
  const { isDarkMode, userInfo } = useApp()
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.userInfoWrapper,
          { backgroundColor: theme.my_tab_info_bg_color },
        ]}>
        <Image style={styles.bgCover} source={bg_my_tab_info} />
        <FastImage style={styles.cover} source={{ uri: cover }} />
        <View style={styles.infoWrapper}>
          <Text style={[styles.title, { color: theme.module_title_color }]}>
            {userInfo.detailInfo?.nickName || '未登录'}
          </Text>
          <View style={styles.tagWrapper}>
            <Image style={styles.vipTagIcon} source={icon_vip} />
            <View style={styles.separator} />
            <Image style={styles.childVipTagIcon} source={icon_child_vip} />
            <View style={styles.separator} />
            <Image style={styles.sVipTagIcon} source={icon_svip} />
          </View>
        </View>
        <View style={styles.infoButtonWrapper}>
          <Text style={styles.buttonLabel}>购买会员</Text>
          <Image style={styles.iconPlay} source={icon_my_tab_play} />
        </View>
      </View>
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
    backgroundColor: '#F1F7F9',
    paddingLeft: xmUIHSpace(32),
  },
  cover: {
    width: xmUIEle(139),
    height: xmUIEle(139),
    borderRadius: xmUIEle(100),
    overflow: 'hidden',
    borderWidth: xmUIEle(3),
    borderColor: 'white',
  },
  infoWrapper: {
    marginLeft: xmUIHSpace(45),
  },
  title: {
    fontSize: xmUIFont(34),
    fontWeight: '500',
    color: '#131313',
    marginBottom: xmUIVSpace(20),
  },
  tagWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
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
    right: xmUIHSpace(184),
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
    color: '#FFFFFF',
    marginRight: xmUIHSpace(13),
  },
  iconPlay: {
    width: xmUIEle(19),
    height: xmUIEle(21),
  },
  toolButtonWrapper: {
    width: xmUIEle(300),
    height: xmUIEle(240),
    backgroundColor: '#EDF0F1',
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
    color: '#444444',
  },
})
export default MyTabHeader
