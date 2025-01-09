import { NativeModules, StyleSheet, Text, View } from 'react-native'
import React, { memo, useContext } from 'react'
import { IPItemData } from '../../../../types/tabContent'
import { xmUIEle, xmUIFont, xmUIHSpace } from '../../../../utils/bigScreen'
import { ThemeContext } from '../../../../context/themeContext'
import isEqual from 'lodash.isequal'
import { FastImage, Touch } from '@xmly/rn-components'
import eventReport from '../../../../eventReport'
import { TabItem, TabType } from '../../../../types/tab'
import { safetyToString } from '@xmly/rn-utils'

type Props = {
  item: IPItemData
  index: number
  tabData: TabItem
}

const IPItem = ({ item, index, tabData }: Props) => {
  const theme = useContext(ThemeContext)
  const handleIpItemPress = () => {
    NativeModules.Page.start(
      `tingcar://open?msg_type=hot_ip_album&title=${item.hot_ip_name}&id=${item.hot_ip_id}`,
    )
    if (tabData.tab_type === TabType.Common) {
      eventReport.channelPageIpClick({
        channelId: safetyToString(tabData.id),
        channelName: tabData.tab_name,
        contentId: safetyToString(item.hot_ip_id),
        contentName: item.hot_ip_name,
      })
    }
  }
  return (
    <Touch activeOpacity={1} onPress={handleIpItemPress}>
      <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
        <FastImage
          key={item.hot_ip_icon}
          style={styles.cover}
          source={{ uri: item.hot_ip_icon }}
          resizeMode='contain'
          imgWidth={xmUIEle(195)}
          imgHeight={xmUIEle(195)}
        />
        <Text style={[styles.title, { color: theme.item_title_color }]}>
          {item.hot_ip_name}
        </Text>
      </View>
    </Touch>
  )
}

export default memo(IPItem, isEqual)

const styles = StyleSheet.create({
  container: {
    width: xmUIEle(195),
    alignItems: 'center',
    marginLeft: xmUIHSpace(35),
  },
  cover: {
    width: xmUIEle(195),
    height: xmUIEle(195),
    marginBottom: xmUIEle(15),
  },
  title: {
    fontSize: xmUIFont(28),
    fontWeight: '500',
    fontFamily: 'HarmonyOS_Sans_SC',
    color: '#444444',
  },
})
