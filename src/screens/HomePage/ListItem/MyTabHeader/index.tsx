import { Image, View, Text, StyleSheet } from 'react-native'
import React from 'react'
import { FastImage } from '@xmly/rn-components'
import {
  xmUIEle,
  xmUIFont,
  xmUIHSpace,
  xmUIVSpace,
} from '../../../../utils/bigScreen'
import icon_vip from '../../../../appImages/icon_vip'
import icon_kid_vip from '../../../../appImages/icon_kid_vip'
import icon_svip from '../../../../appImages/icon_svip'
import bg_my_tab_info from '../../../../appImages/bg_my_tab_info'
import icon_my_tab_play from '../../../../appImages/icon_my_tab_play'
import icon_yigou from '../../../../appImages/icon_yigou'
import icon_settings from '../../../../appImages/icon_settings'

type Props = {
  data: any
}

const MyTabHeader = (props: Props) => {
  const cover = ''
  return (
    <View style={styles.container}>
      <View style={styles.userInfoWrapper}>
        <Image style={styles.bgCover} source={bg_my_tab_info} />
        <FastImage style={styles.cover} source={{ uri: cover }} />
        <View style={styles.infoWrapper}>
          <Text style={styles.title}>{'转角记忆朦胧的那盏灯'}</Text>
          <View style={styles.tagWrapper}>
            <Image style={styles.vipTagIcon} source={icon_vip} />
            <View style={styles.separator} />
            <Image style={styles.kidVipTagIcon} source={icon_kid_vip} />
            <View style={styles.separator} />
            <Image style={styles.sVipTagIcon} source={icon_svip} />
          </View>
        </View>
        <View style={styles.infoButtonWrapper}>
          <Text style={styles.buttonLabel}>购买会员</Text>

          <Image style={styles.iconPlay} source={icon_my_tab_play} />
        </View>
      </View>
      <View style={styles.toolButtonWrapper}>
        <Image style={styles.toolIcon} source={icon_yigou} />
        <Text style={styles.toolLabel}>我的已购</Text>
      </View>
      <View style={styles.toolButtonWrapper}>
        <Image style={styles.toolIcon} source={icon_settings} />
        <Text style={styles.toolLabel}>设置</Text>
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
  kidVipTagIcon: {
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
