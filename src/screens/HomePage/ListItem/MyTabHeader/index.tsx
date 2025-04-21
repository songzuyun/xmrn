import { Image, View, StyleSheet, NativeModules } from 'react-native'
import React, { memo, useContext } from 'react'
import { FastImage, Touch } from '@xmly/rn-components'
import {
  xmCarUIEle,
  xmCarUIFont,
  xmCarUIHSpace,
  xmCarUIVSpace,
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
import icon_header_arrow from '../../../../appImages/icon_header_arrow'
import { ThemeContext } from '../../../../context/themeContext'
import useApp from '../../../../hooks/useApp'
import eventReport from '../../../../eventReport'
import isEqual from 'lodash.isequal'
import { TAB_HEADER_HEIGHT, TAB_HEADER_MARGIN_BOTTOM } from '../../../../constants'
import GlobalText from '../../../../components/GlobalText'

type Props = {
  data: any
}

/**
 * 格式化会员过期时间为YYYY-MM-DD格式
 * @param detailInfo 用户详情信息
 * @returns 格式化后的日期字符串
 */
const formatVipExpireTime = (detailInfo: any): string => {
  if (!detailInfo) return '';
  
  let dateStr = '';
  
  // 优先判断大师课会员
  if (detailInfo.isMasterClassVip && detailInfo.masterClassVipExpireTime) {
    dateStr = formatDateString(detailInfo.masterClassVipExpireTime);
  }
  // 其次判断少儿会员
  else if (detailInfo.isChildVip && detailInfo.childVipExpireTime) {
    dateStr = formatDateString(detailInfo.childVipExpireTime);
  }
  // 最后判断普通会员
  else if (detailInfo.isVip && detailInfo.vipExpireTime) {
    dateStr = formatDateString(detailInfo.vipExpireTime);
  }
  
  // 如果有日期，添加"到期 | "后缀
  return dateStr ? `${dateStr} 到期 | ` : '';
}

/**
 * 将时间戳或日期字符串格式化为YYYY-MM-DD格式
 * @param dateString 日期字符串或时间戳
 * @returns 格式化后的日期字符串
 */
const formatDateString = (dateString: string | number): string => {
  try {
    const date = new Date(dateString);
    const year = date.getFullYear();
    // 月份和日期需要补零
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch (e) {
    return '';
  }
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

  // 处理开通记录点击事件
  const handlePressOpenRecord = () => {
    // 后续实现
    console.log('开通记录点击')
  }

  console.log({ userInfo })

  return (
    <View style={styles.container}>
      {/* 第一行：用户信息 */}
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
          <View style={[
            styles.infoWrapper
          ]}>
            <GlobalText
              style={[styles.title, { color: theme.module_title_color }]}
              numberOfLines={1}>
              {userInfo.detailInfo?.nickName || '登录即可同步历史和订阅记录'}
            </GlobalText>
            {userInfo.detailInfo?.isLogin ? (
              <>
                {formatVipExpireTime(userInfo.detailInfo).length > 0 ? (
                  <View style={styles.vipInfoRow}>
                    <GlobalText style={styles.expireTimeText}>
                      {formatVipExpireTime(userInfo.detailInfo)}
                    </GlobalText>
                    <Touch onPress={handlePressOpenRecord}>
                      <View style={styles.openRecordWrapper}>
                        <GlobalText style={styles.openRecordText}>开通记录 </GlobalText>
                        <Image 
                          style={styles.openRecordArrow} 
                          source={icon_header_arrow} 
                        />
                      </View>
                    </Touch>
                  </View>
                ) : null}
              </>
            ) : null}
          </View>
          <Touch
            style={styles.infoButtonWrapper}
            activeOpacity={1}
            onPress={handleButton}>
            {userInfo.detailInfo?.isLogin ? (
              <View style={styles.infoButtonView}>
                <GlobalText style={styles.buttonLabel}>购买会员</GlobalText>
                <Image style={styles.iconPlay} source={icon_my_tab_play} />
              </View>
            ) : (
              <View style={styles.infoButtonView}>
                <GlobalText style={styles.buttonLabel}>立即登录</GlobalText>
              </View>
            )}
          </Touch>
        </View>
      </Touch>
      
      {/* 第二行：工具按钮 */}
      <View style={styles.toolsRow}>
        <Touch activeOpacity={1} onPress={handlePressPaid}>
          <View
            style={[
              styles.toolButtonWrapper,
              { backgroundColor: theme.my_tab_tool_bg_color },
            ]}>
            <GlobalText style={[styles.toolLabel, { color: theme.item_title_color }]}>
              我的已购
            </GlobalText>
            <Image
              style={styles.toolIcon}
              source={isDarkMode ? icon_yigou_dark : icon_yigou}
            />
          </View>
        </Touch>
        <Touch activeOpacity={1} onPress={handlePressSettings}>
          <View
            style={[
              styles.toolButtonWrapper,
              { backgroundColor: theme.my_tab_tool_bg_color },
            ]}>
            <GlobalText style={[styles.toolLabel, { color: theme.item_title_color }]}>
              设置
            </GlobalText>
            <Image
              style={styles.toolIcon}
              source={isDarkMode ? icon_settings_dark : icon_settings}
            />
          </View>
        </Touch>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    marginHorizontal: xmCarUIHSpace(52),
    justifyContent: 'space-between',
    marginBottom: TAB_HEADER_MARGIN_BOTTOM,
  },
  bgCover: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: xmCarUIEle(331),
    height: xmCarUIEle(234),
  },
  userInfoWrapper: {
    borderRadius: xmCarUIEle(12),
    flexDirection: 'row',
    width: '100%',
    height: TAB_HEADER_HEIGHT,
    alignItems: 'center',
    paddingLeft: xmCarUIHSpace(32),
    marginBottom: xmCarUIVSpace(30),
  },
  coverWrapper: {
    borderWidth: xmCarUIEle(3.5),
    borderColor: 'rgb(242, 243, 248)',
    borderRadius: xmCarUIEle(100),
    overflow: 'hidden',
  },
  cover: {
    margin: xmCarUIEle(2),
    width: xmCarUIEle(139),
    height: xmCarUIEle(139),
    borderRadius: xmCarUIEle(100),
    overflow: 'hidden',
    borderWidth: xmCarUIEle(2),
    borderColor: 'transparent',
  },
  infoWrapper: {
    marginLeft: xmCarUIHSpace(45),
  },
  title: {
    fontSize: xmCarUIFont(34),
    fontWeight: '500',
    lineHeight: xmCarUIEle(42),
  },
  tagWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: xmCarUIVSpace(20),
  },
  vipTagIcon: {
    width: xmCarUIEle(99),
    height: xmCarUIEle(23),
  },
  childVipTagIcon: {
    width: xmCarUIEle(99),
    height: xmCarUIEle(23),
  },
  sVipTagIcon: {
    width: xmCarUIEle(115),
    height: xmCarUIEle(23),
  },
  separator: {
    width: xmCarUIEle(2),
    height: xmCarUIEle(15),
    backgroundColor: '#DCDCDC',
    marginHorizontal: xmCarUIHSpace(16),
  },
  infoButtonWrapper: {
    position: 'absolute',
    right: xmCarUIHSpace(164),
    top: xmCarUIVSpace(87),
  },
  infoButtonView: {
    width: xmCarUIEle(287),
    height: xmCarUIEle(76),
    backgroundColor: '#FF4444',
    borderRadius: xmCarUIEle(73),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: {
    fontSize: xmCarUIFont(28),
    fontWeight: '500',
    color: '#FFFFFF',
    lineHeight: xmCarUIEle(34),
  },
  iconPlay: {
    width: xmCarUIEle(19),
    height: xmCarUIEle(21),
    marginLeft: xmCarUIHSpace(13),
  },
  toolsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flex: 1,
  },
  toolButtonWrapper: {
    width: xmCarUIEle(628),
    height: xmCarUIEle(182),
    borderRadius: xmCarUIEle(12),
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: xmCarUIHSpace(68),
  },
  toolIcon: {
    width: xmCarUIEle(70),
    height: xmCarUIEle(70),
  },
  toolLabel: {
    fontSize: xmCarUIFont(28),
    fontWeight: '500',
    lineHeight: xmCarUIEle(40),
  },
  vipInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: xmCarUIEle(30),
    marginTop: xmCarUIVSpace(15),
  },
  expireTimeText: {
    fontSize: xmCarUIFont(22),
    color: '#777777',
    lineHeight: xmCarUIEle(30),
  },
  openRecordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: xmCarUIEle(30),
  },
  openRecordText: {
    fontSize: xmCarUIFont(22),
    color: '#777777',
    lineHeight: xmCarUIEle(30),
  },
  openRecordArrow: {
    width: xmCarUIEle(12),
    height: xmCarUIEle(15),
    tintColor: '#777777',
    alignSelf: 'center',
  },
})

export default memo(MyTabHeader, isEqual)
