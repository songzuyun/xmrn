import { NativeModules, View } from 'react-native'
import React, { memo } from 'react'
import { TabContentIPList } from '../../../../types/tabContent'
import { StyleSheet } from 'react-native'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import ModuleHeader from '../ModuleHeader'
import { LIST_MAX_LENGTH } from '../../../../constants'
import IPItem from './IPItem'
import { TabItem } from '../../../../types/tab'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import isEqual from 'lodash.isequal'
import NativePage from '../../../../specs/NativePage'

type Props = {
  data: TabContentIPList
  tabData: TabItem
}

const IPList = ({ data, tabData }: Props) => {
  const handleExpo = () => {
    eventReport.channelPageIpExpo({
      channelId: safetyToString(tabData.id),
      channelName: tabData.tab_name,
    })
  }
  const handleJumpMore = () => {
    //跳转到热门IP更多
    NativePage.start(
      `tingcar://open?msg_type=hot_ip_more&title=${
        data.title
      }&data=${JSON.stringify(data.module_data)}`,
    )
  }
  return (
    <ScrollAnalyticComp
      itemKey={`IpList_${data.title}_${data.id}`}
      onShow={handleExpo}>
      <View style={styles.container}>
        <ModuleHeader label={data.title} onPress={handleJumpMore} />
        <View style={styles.listWrapper}>
          {data.module_data.ip_list
            ?.slice(0, LIST_MAX_LENGTH)
            .map((item, index) => {
              return (
                <IPItem
                  key={index}
                  item={item}
                  index={index}
                  tabData={tabData}
                />
              )
            })}
        </View>
      </View>
    </ScrollAnalyticComp>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrapper: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginHorizontal: xmCarUIHSpace(52),
    marginBottom: xmCarUIVSpace(60),
  },
})

export default memo(IPList, isEqual)
