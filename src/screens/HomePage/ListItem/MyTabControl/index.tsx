import { Image, View, Text, StyleSheet, NativeModules } from 'react-native'
import React, { memo, useContext } from 'react'
import { Touch } from '@xmly/rn-components'
import {
  xmUIEle,
  xmUIFont,
  xmUIHSpace,
  xmUIVSpace,
} from '../../../../utils/bigScreen'
import icon_yigou from '../../../../appImages/icon_yigou'
import icon_yigou_dark from '../../../../appImages/icon_yigou_dark'
import icon_settings from '../../../../appImages/icon_settings'
import icon_settings_dark from '../../../../appImages/icon_settings_dark'
import { ThemeContext } from '../../../../context/themeContext'
import useApp from '../../../../hooks/useApp'
import eventReport from '../../../../eventReport'
import isEqual from 'lodash.isequal'
import { TAB_HEADER_MARGIN_BOTTOM } from '../../../../constants'

type Props = {
  data: any
}

const MyTabControl = (props: Props) => {
  const theme = useContext(ThemeContext)
  const { isDarkMode } = useApp()

  const handlePressPaid = () => {
    NativeModules.Page.start('tingcar://open?msg_type=my_purchase')
    eventReport.myPagePaidContentClick()
  }
  
  const handlePressSettings = () => {
    NativeModules.Page.start('tingcar://open?msg_type=setting')
    eventReport.myPageSettingsClick()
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
          accessibilityRole="button"
          accessibilityHint="查看已购内容">
          <View
            style={[
              styles.toolButtonWrapper,
              { backgroundColor: theme.my_tab_info_bg_color },
            ]}>
            <Text style={[styles.toolLabel, { color: theme.item_title_color }]}>
              已购
            </Text>
            <Image
              style={styles.toolIcon}
              source={isDarkMode ? icon_yigou_dark : icon_yigou}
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
          accessibilityRole="button"
          accessibilityHint="进入应用设置">
          <View
            style={[
              styles.toolButtonWrapper,
              { backgroundColor: theme.my_tab_info_bg_color },
            ]}>
            <Text style={[styles.toolLabel, { color: theme.item_title_color }]}>
              设置
            </Text>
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
    marginHorizontal: xmUIHSpace(52),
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
    width: xmUIHSpace(32),
  },
  toolButtonWrapper: {
    height: xmUIEle(182),
    borderRadius: xmUIEle(12),
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: xmUIHSpace(68),
  },
  toolIcon: {
    width: xmUIEle(70),
    height: xmUIEle(70),
  },
  toolLabel: {
    fontSize: xmUIFont(32),
    fontWeight: '500',
    fontFamily: 'HarmonyOS_Sans_SC',
  },
})

export default memo(MyTabControl, isEqual) 