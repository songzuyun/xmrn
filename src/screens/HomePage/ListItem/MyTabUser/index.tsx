import { Image, View, StyleSheet } from 'react-native'
import React, { memo, useContext } from 'react'
import { Touch } from '@xmly/rn-components'
import LinearGradient from 'react-native-linear-gradient'
import {
  xmCarUIEle,
  xmCarUIFont,
  xmCarUIHSpace,
  xmCarUIVSpace,
} from '../../../../utils/bigScreen'
import img_user_cover from '../../../../appImages/img_user_cover'
import icon_header_arrow from '../../../../appImages/icon_header_arrow'
import { ThemeContext } from '../../../../context/themeContext'
import { RNImageContext } from '../../../../context/RNImageContext'
import { ThemeStyle } from '../../../../types/themeInfo'
import useApp from '../../../../hooks/useApp'
import eventReport from '../../../../eventReport'
import isEqual from 'lodash.isequal'
import { TAB_HEADER_HEIGHT, TAB_HEADER_MARGIN_BOTTOM } from '../../../../constants'
import { useNavigation } from '@react-navigation/native'
import GlobalText from '../../../../components/GlobalText'
import NativePage from '../../../../specs/NativePage'
import { RootNavigationProps } from '../../../../routes/type'
import eventNewReport from '../../../../eventReport/eventNewReport'

type Props = {
  data: any
}

/**
 * 会员续费按钮文字颜色配置（日间模式）
 */
const VIP_RENEW_TEXT_COLORS = {
  VIP_1: '#461717',  // 普通会员文字颜色
  VIP_2: '#523400',  // 少儿会员文字颜色
  VIP_3: '#131313',  // 大师课会员文字颜色
  DEFAULT: '#FFFFFF' // 默认文字颜色
}

/**
 * 会员续费按钮背景颜色配置（日间模式）
 */
const VIP_RENEW_BG_COLORS = {
  VIP_2: 'rgba(255, 217, 82, 0.8)' // 少儿会员背景颜色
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
  // return dateStr ? `${dateStr} 到期 | ` : '';
  return dateStr ? `${dateStr} 到期` : '';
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

/**
 * 判断用户的VIP类型
 * @param detailInfo 用户详情信息
 * @returns VIP类型代码：3-大师课会员，2-少儿会员，1-普通会员，0-非会员
 */
const getVipType = (detailInfo: any): number => {
  if (!detailInfo) return 0;

  // 优先判断大师课会员
  if (detailInfo.isMasterClassVip) {
    return 3;
  }
  else if (detailInfo.isVip) {
    return 1;
  }
  else if (detailInfo.isChildVip) {
    return 2;
  }
  // 非会员
  return 0;
}

/**
 * 获取会员按钮样式
 * @param vipType VIP类型
 * @param theme 当前主题
 * @returns 按钮样式对象
 */
const getVipButtonStyle = (vipType: number, theme: ThemeStyle) => {
  // 如果不是会员，使用普通登录按钮颜色
  if (vipType === 0) {
    return { backgroundColor: theme.login_btn_bg_color };
  }

  // 根据会员类型返回不同的样式
  switch (vipType) {
    case 1:
      return { backgroundColor: theme.vip_renew_btn_bg_color_1 };
    case 2:
      return { backgroundColor: VIP_RENEW_BG_COLORS.VIP_2 };
    case 3:
      // vipType为3时需要使用LinearGradient，这里返回null，在组件中特殊处理
      return null;
    default:
      return { backgroundColor: theme.login_btn_bg_color };
  }
}

/**
 * 获取会员按钮文字颜色
 * @param vipType VIP类型
 * @param theme 当前主题
 * @returns 文字颜色
 */
const getVipButtonTextColor = (vipType: number, theme: ThemeStyle) => {
  // // 判断是否为暗色模式（可以根据实际情况调整判断逻辑）
  // const isDarkTheme = theme.bg_color === '#131313';

  // if (isDarkTheme) {
  //   // 暗色模式下的颜色可以在这里定义
  //   // 暂时返回默认值
  //   return VIP_RENEW_TEXT_COLORS.DEFAULT;
  // }

  // 日间模式下根据会员类型返回不同的文字颜色
  switch (vipType) {
    case 1:
      return VIP_RENEW_TEXT_COLORS.VIP_1;
    case 2:
      return VIP_RENEW_TEXT_COLORS.VIP_2;
    case 3:
      return VIP_RENEW_TEXT_COLORS.VIP_3;
    default:
      return VIP_RENEW_TEXT_COLORS.DEFAULT;
  }
}

const MyTabUser = (props: Props) => {
  const theme = useContext(ThemeContext)
  const themeImage = useContext(RNImageContext)
  const { userInfo } = useApp()
  const navigation = useNavigation<RootNavigationProps>()
  const { isDarkMode } = useApp();
  // 获取当前用户的VIP类型
  const vipType = getVipType(userInfo.detailInfo);
  console.log('vipType', vipType)
  console.log('userInfo.detailInfo', JSON.stringify(userInfo.detailInfo))

  // 获取渐变颜色（根据主题）
  const getGradientColors = () => {
    if (isDarkMode) {
      // 夜间模式下根据VIP类型返回不同的渐变色
      switch (vipType) {
        case 1:
          return ['rgba(255, 188, 160, 0.09)', 'rgba(255, 172, 138, 0.15)']; // VIP 1夜间渐变色
        case 2:
          return ['rgba(254, 238, 165, 0.29)', 'rgba(255, 245, 194, 0.25)', 'rgba(252, 242, 188, 0.18)']; // VIP 2夜间渐变色
        case 3:
          return ['rgba(255, 217, 152, 0.3)', 'rgba(241, 247, 254, 0.3)', 'rgba(152, 199, 255, 0.3)']; // VIP 3夜间渐变色
        default:
          return ['#1B1B1B', '#1B1B1B']; // 非VIP夜间渐变色
      }
    }

    // 日间模式下根据VIP类型返回不同的渐变色
    switch (vipType) {
      case 1:
        return ['#F9EBE2', '#FBE3D6']; // VIP 1渐变色
      case 2:
        return ['rgba(255, 250, 223, 0.6)', 'rgba(255, 242, 185, 0.6)']; // VIP 2渐变色
      case 3:
        return ['#D5E8FF', '#E6F2FF', '#FFFFFF', '#FFE9CE']; // VIP 3渐变色
      default:
        return ['#E9EDF2', '#E9EDF2']; // 非VIP渐变色
    }
  }

  // 获取渐变起点和终点
  const getGradientPoints = () => {
    switch (vipType) {
      case 1:
        // 278度对应的起点和终点
        return {
          start: { x: 0.1, y: 0.8 },
          end: { x: 0.9, y: 0.2 }
        };
      case 2:
        // 279度对应的起点和终点
        return {
          start: { x: 0.1, y: 0.8 },
          end: { x: 0.9, y: 0.1 }
        };
      case 3:
        // 284度对应的起点和终点
        return {
          start: { x: 0, y: 0.9 },
          end: { x: 1, y: 0.1 }
        };
      default:
        // 默认垂直渐变
        return {
          start: { x: 0.5, y: 1 },
          end: { x: 0.5, y: 0 }
        };
    }
  }

  // 根据VIP类型获取对应的前景图片
  const getForegroundImage = () => {
    const image = vipType === 1 ? themeImage?.my_tabheader_foreground_1 :
      vipType === 2 ? themeImage?.my_tabheader_foreground_2 :
        vipType === 3 ? themeImage?.my_tabheader_foreground_3 : null;

    console.log('getForegroundImage', vipType, image);
    return image;
  }

  // 根据VIP类型获取对应的会员图标
  const getVipIcon = () => {
    switch (vipType) {
      case 1:
        return themeImage?.my_tabheader_vip;
      case 2:
        return themeImage?.my_tabheader_child_vip;
      case 3:
        return themeImage?.my_tabheader_svip;
      default:
        return null;
    }
  }

  const handleButton = async () => {
    navigation.navigate('VipPage', {
      title: '会员中心',
    })

    // NativePage.start(
    //   `tingcar://open?msg_type=purchase_dialog&extra=${''}`,
    // )
    // eventReport.myPageBuyVipClick({
    //   payStatus: !userInfo.detailInfo?.isVip ? '1' : '2',
    // })
    eventNewReport.myPageVipClick({ buttonName: vipType > 0 ? '续费会员' : '开通会员' })
  }

  const handleLogin = () => {
    if (userInfo.detailInfo?.isLogin) {
      return
    }
    NativePage.start(
      `tingcar://open?msg_type=login`,
    )
    // navigation.navigate('AlbumListPage', {
    //   title: '标题',
    //   cardId: 123,
    //   cardSegmentId: 456
    // })
  }

  // 处理退出登录点击事件
  const handleLogout = () => {
    NativePage.start('tingcar://open?msg_type=logout')
  }

  // 处理开通记录点击事件
  const handlePressOpenRecord = () => {
    // 后续实现
    console.log('开通记录点击')
    NativePage.start('tingcar://open?msg_type=vip_info_dialog')
  }

  return (
    <View style={styles.container}>
      <Touch
        activeOpacity={1} >
        <View
          style={[
            styles.userInfoWrapper,
            { backgroundColor: 'transparent' },
          ]}>
          {/* 背景图片或渐变色 */}
          {vipType > 0 ? (
            <LinearGradient
              colors={getGradientColors()}
              style={styles.gradientBackground}
              {...getGradientPoints()}
            />
          ) : (
            <LinearGradient
              colors={getGradientColors()}
              style={styles.gradientBackground}
              start={{ x: 0.5, y: 1 }}
              end={{ x: 0.5, y: 0 }}
            />
          )}

          {/* 如果是VIP用户，显示前景图片 */}
          {vipType > 0 && getForegroundImage() && (
            <Image
              style={styles.foreground}
              source={getForegroundImage() as any}
              resizeMode="contain"
              onError={(e) => console.log('前景图片加载失败', e.nativeEvent.error)}
              onLoad={() => console.log('前景图片加载成功')}
            />
          )}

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
            <Touch
              activeOpacity={1}
              onPress={handleLogin}
              accessible={true}
              accessibilityLabel="立即登录"
              accessibilityRole="button">
              <View style={styles.titleRow}>
                <GlobalText
                  style={[
                    styles.title,
                    { color: theme.my_tab_user_name_color, flexShrink: 1 }
                  ]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {userInfo.detailInfo?.nickName || '立即登录'}
                </GlobalText>
                {userInfo.detailInfo?.isLogin && vipType > 0 && getVipIcon() && (
                  <View style={styles.vipIconContainer}>
                    <Image
                      style={styles.vipIconBadge}
                      source={getVipIcon() as any}
                      resizeMode="contain"
                    />
                  </View>
                )}
              </View>
            </Touch>
            {userInfo.detailInfo?.isLogin ? (
              <>
                {formatVipExpireTime(userInfo.detailInfo).length > 0 ? (
                  <View style={styles.vipInfoRow}>
                    <GlobalText
                      style={[styles.expireTimeText, { color: theme.my_tab_user_sub_name_color, overflow: 'hidden', flexShrink: 1 }]}
                      numberOfLines={1}
                      ellipsizeMode="middle"
                    >
                      {formatVipExpireTime(userInfo.detailInfo)}
                    </GlobalText>
                    {/* <Touch
                      onPress={handlePressOpenRecord}
                      accessible={true}
                      accessibilityLabel="开通记录"
                      accessibilityRole="button">
                      <View style={styles.openRecordWrapper}>
                        <GlobalText style={[styles.openRecordText, { color: theme.my_tab_user_sub_name_color }]}>开通记录 </GlobalText>
                        <Image
                          style={[styles.openRecordArrow, { tintColor: theme.my_tab_user_sub_name_color }]}
                          source={icon_header_arrow}
                        />
                      </View>
                    </Touch> */}
                  </View>
                ) : null}
              </>
            ) : (
              <View style={styles.vipInfoRow}>
                <GlobalText style={[styles.notLoginInfoText, { color: theme.regularTextColor }]}>
                  登录后查看更多信息
                </GlobalText>
              </View>
            )}
          </View>
          <View style={{ flexShrink: 1, flexGrow: 1, minWidth: 0 }} />
          <View style={styles.buttonsContainer}>
            {userInfo.detailInfo?.isLogin ? (
              <Touch
                activeOpacity={1}
                onPress={handleButton}
                accessible={true}
                accessibilityLabel={vipType > 0 ? '续费会员' : '开通会员'}
                accessibilityRole="button">
                {vipType === 3 ? (
                  <LinearGradient
                    colors={[
                      theme.vip_renew_btn_bg_color_3_end,
                      theme.vip_renew_btn_bg_color_3_middle,
                      theme.vip_renew_btn_bg_color_3_start
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    angle={147}
                    style={styles.vipButtonView}>
                    <GlobalText style={[styles.buttonLabel, { color: getVipButtonTextColor(vipType, theme) }]}>
                      {vipType > 0 ? '续费会员' : '开通会员'}
                    </GlobalText>
                  </LinearGradient>
                ) : (
                  <View style={[
                    styles.vipButtonView,
                    vipType > 0 ? getVipButtonStyle(vipType, theme) : { backgroundColor: theme.exit_login_bg_color }
                  ]}>
                    <GlobalText style={[
                      vipType > 0 ? styles.buttonLabel : styles.logoutButtonLabel,
                      vipType > 0 ? { color: getVipButtonTextColor(vipType, theme) } : { color: theme.titleColor }
                    ]}>
                      {vipType > 0 ? '续费会员' : '开通会员'}
                    </GlobalText>
                  </View>
                )}
              </Touch>
            ) : null}
            {/* <Touch
              activeOpacity={1}
              onPress={userInfo.detailInfo?.isLogin ? handleLogout : handleLogin}
              accessible={true}
              accessibilityLabel={userInfo.detailInfo?.isLogin ? '退出登录' : '立即登录'}
              accessibilityRole="button">
              <View style={[
                styles.logoutButtonView, 
                { backgroundColor: vipType > 0 ? 'rgba(255, 255, 255, 0.8)' : theme.login_btn_bg_color }
              ]}>
                <GlobalText style={[
                  styles.logoutButtonLabel, 
                  { 
                    color: vipType > 0 
                      ? (isDarkMode ? '#282828' : '#444444') 
                      : theme.titleColor 
                  }
                ]}>{userInfo.detailInfo?.isLogin ? '退出登录' : '立即登录'}</GlobalText>
              </View>
            </Touch> */}
          </View>
        </View>
      </Touch>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginLeft: xmCarUIHSpace(52),
    marginRight: xmCarUIHSpace(62),
    marginBottom: TAB_HEADER_MARGIN_BOTTOM,
  },
  bgCover: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: xmCarUIEle(331),
    height: xmCarUIEle(234),
  },
  bgCoverFull: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  foreground: {
    position: 'absolute',
    height: '100%',
    width: xmCarUIEle(300),
    right: 0,
    zIndex: 1,
  },
  userInfoWrapper: {
    borderRadius: xmCarUIEle(6),
    flexDirection: 'row',
    flex: 1,
    height: TAB_HEADER_HEIGHT,
    alignItems: 'center',
    paddingLeft: xmCarUIHSpace(32),
    paddingRight: xmCarUIHSpace(32),
    overflow: 'hidden',
    justifyContent: 'space-between', // 新增，让按钮组始终在最右侧
  },
  coverWrapper: {
    borderRadius: xmCarUIEle(52),
    overflow: 'hidden',
    zIndex: 2,
    // 不设置flex
  },
  cover: {
    width: xmCarUIEle(104),
    height: xmCarUIEle(104),
    borderRadius: xmCarUIEle(52),
    overflow: 'hidden',
  },
  infoWrapper: {
    marginLeft: xmCarUIHSpace(40),
    zIndex: 2,
    flexShrink: 1, // 允许收缩
    // minWidth: xmCarUIEle(80), // 防止被压缩到0
    // 不设置flex: 1
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flexShrink: 1, // 允许收缩
  },
  title: {
    fontSize: xmCarUIFont(34),
    fontWeight: '500',
    color: '#131313',
    lineHeight: xmCarUIEle(42),
  },
  vipIconBadge: {
    width: xmCarUIEle(61),
    height: xmCarUIEle(24),
  },
  vipIconContainer: {
    height: xmCarUIEle(42),  // 与标题文本行高相同
    justifyContent: 'center', // 垂直居中
    alignItems: 'center',    // 水平居中
    marginLeft: xmCarUIHSpace(10),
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
  buttonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 2,
    // 不设置flex
  },
  infoButtonWrapper: {
    right: xmCarUIHSpace(56),
    // top: xmCarUIVSpace(87),
    zIndex: 2,
  },
  infoButtonView: {
    width: xmCarUIEle(287),
    height: xmCarUIEle(76),
    backgroundColor: '#FF4444',
    borderRadius: xmCarUIEle(6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: xmCarUIHSpace(52),
  },
  loginButtonView: {
    width: xmCarUIEle(176),
    height: xmCarUIEle(76),
    backgroundColor: '#75809E', // 这个将被主题颜色覆盖
    borderRadius: xmCarUIEle(6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vipButtonView: {
    width: xmCarUIEle(176),
    height: xmCarUIEle(76),
    backgroundColor: '#75809E', // 这个将被主题颜色覆盖
    borderRadius: xmCarUIEle(6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: xmCarUIHSpace(32),
  },
  logoutButtonView: {
    width: xmCarUIEle(176),
    height: xmCarUIEle(76),
    backgroundColor: '#FFFFFF80',
    borderRadius: xmCarUIEle(6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: {
    fontSize: xmCarUIFont(28),
    fontWeight: '500',
  },
  logoutButtonLabel: {
    fontSize: xmCarUIFont(28),
    fontWeight: '500',
    color: '#444444',
    lineHeight: xmCarUIEle(34),
  },
  iconPlay: {
    width: xmCarUIEle(19),
    height: xmCarUIEle(21),
    marginLeft: xmCarUIHSpace(13),
  },
  vipInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: xmCarUIEle(30),
    marginTop: xmCarUIVSpace(15),
    flexShrink: 1, // 允许收缩
  },
  expireTimeText: {
    fontSize: xmCarUIFont(24),
    color: '#777777',
    lineHeight: xmCarUIEle(30),
  },
  notLoginInfoText: {
    fontSize: xmCarUIFont(24),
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
    width: xmCarUIEle(16),
    height: xmCarUIEle(32),
    tintColor: '#777777',
    alignSelf: 'center',
  },
  gradientBackground: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
  },
})

export default memo(MyTabUser, isEqual) 