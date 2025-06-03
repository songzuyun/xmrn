import { Image, NativeModules, StyleSheet, View } from 'react-native'
import React, { memo, useContext } from 'react'
import { IPItemData } from '../../../../types/tabContent'
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace } from '../../../../utils/bigScreen'
import { ThemeContext } from '../../../../context/themeContext'
import isEqual from 'lodash.isequal'
import { Touch } from '@xmly/rn-components'
import eventReport from '../../../../eventReport'
import { TabItem, TabType } from '../../../../types/tab'
import { safetyToString } from '@xmly/rn-utils'
import GlobalText from '../../../../components/GlobalText'
import NativePage from '../../../../specs/NativePage'

type Props = {
  item: IPItemData
  index: number
  tabData: TabItem
}

const IPItem = ({ item, index, tabData }: Props) => {
  const theme = useContext(ThemeContext)
  const handleIpItemPress = () => {
    NativePage.start(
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
        <Image
          key={item.hot_ip_icon}
          style={styles.cover}
          source={{ uri: item.hot_ip_icon }}
          resizeMode='stretch'
        />
        <GlobalText style={[styles.title, { color: theme.item_title_color }]}>
          {item.hot_ip_name}
        </GlobalText>
      </View>
    </Touch>
  )
}

const styles = StyleSheet.create({
  container: {
    width: xmCarUIEle(195),
    alignItems: 'center',
    marginLeft: xmCarUIHSpace(35),
  },
  cover: {
    width: xmCarUIEle(195),
    height: xmCarUIEle(195),
    marginBottom: xmCarUIEle(15),
  },
  title: {
    fontSize: xmCarUIFont(28),
    fontWeight: '500',
    color: '#444444',
  },
})

export default memo(IPItem, isEqual)
