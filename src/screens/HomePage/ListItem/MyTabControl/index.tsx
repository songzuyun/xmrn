import { Image, View, StyleSheet, NativeModules } from 'react-native'
import React, { memo, useContext } from 'react'
import { Touch } from '@xmly/rn-components'
import {
  xmCarUIEle,
  xmCarUIFont,
  xmCarUIHSpace,
  xmCarUIVSpace,
} from '../../../../utils/bigScreen'
import { ThemeContext } from '../../../../context/themeContext'
import useApp from '../../../../hooks/useApp'
import eventReport from '../../../../eventReport'
import eventNewReport from '../../../../eventReport/eventNewReport'
import isEqual from 'lodash.isequal'
import { TAB_HEADER_MARGIN_BOTTOM } from '../../../../constants'
import GlobalText from '../../../../components/GlobalText'
import { useNavigation } from '@react-navigation/native'
import useRNImage from '../../../../hooks/useRNImage'
import NativePage from '../../../../specs/NativePage'
import { RootNavigationProps } from '../../../../routes/type'

type Props = {
  data: any
}

const MyTabControl = (props: Props) => {
  const theme = useContext(ThemeContext)
  const { isDarkMode } = useApp()
  const navigation = useNavigation<RootNavigationProps>()
  const themeImages = useRNImage()
  const { userInfo } = useApp()
  const handlePressPaid = () => {
    if (!userInfo.detailInfo?.isLogin) {
      NativePage.start(
        `tingcar://open?msg_type=login`,
      )
      return
    }
    navigation.navigate('PurchasePage', { title: '我的已购' })
    eventNewReport.myPagePurchasedClick()
  }

  const handlePressSettings = () => {
    NativePage.start('tingcar://open?msg_type=setting')
    // eventReport.myPageSettingsClick()
    eventNewReport.myPageSettingsClick()
  }

  return (
    <View style={styles.container}>
      {/* 控制按钮 */}
      <View style={styles.toolsRow}>
        <Touch
          activeOpacity={1}
          onPress={handlePressPaid}
          style={styles.touchButton}
          accessible={true}
          accessibilityLabel="已购"
          accessibilityRole="button">
          <View
            style={[
              styles.toolButtonWrapper,
              { backgroundColor: theme.my_tab_info_bg_color },
            ]}>
            <GlobalText style={[styles.toolLabel, { color: theme.titleColor }]}>
              已购
            </GlobalText>
            <Image
              style={styles.toolIcon}
              source={themeImages.icon_yigou}
            />
          </View>
        </Touch>
        <View style={styles.spacer} />
        <Touch
          activeOpacity={1}
          onPress={handlePressSettings}
          style={styles.touchButton}
          accessible={true}
          accessibilityLabel="设置"
          accessibilityRole="button">
          <View
            style={[
              styles.toolButtonWrapper,
              { backgroundColor: theme.my_tab_info_bg_color },
            ]}>
            <GlobalText style={[styles.toolLabel, { color: theme.titleColor }]}>
              设置
            </GlobalText>
            <Image
              style={styles.toolIcon}
              source={themeImages.icon_settings}
            />
          </View>
        </Touch>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: xmCarUIHSpace(52),
    marginBottom: TAB_HEADER_MARGIN_BOTTOM,
  },
  toolsRow: {
    flexDirection: 'row',
    flex: 1,
  },
  touchButton: {
    flex: 1,
  },
  spacer: {
    width: xmCarUIHSpace(32),
  },
  toolButtonWrapper: {
    height: xmCarUIEle(182),
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: xmCarUIHSpace(32),
    paddingRight: xmCarUIHSpace(56),
  },
  toolIcon: {
    width: xmCarUIEle(70),
    height: xmCarUIEle(70),
  },
  toolLabel: {
    fontSize: xmCarUIFont(32),
    fontWeight: '500',
    lineHeight: xmCarUIEle(40),
  },
})

export default memo(MyTabControl, isEqual) 