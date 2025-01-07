import { View } from 'react-native'
import React from 'react'
import { TabContentIPList } from '../../../../types/tabContent'
import { StyleSheet } from 'react-native'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import ModuleHeader from '../ModuleHeader'
import { LIST_MAX_LENGTH } from '../../../../constants'
import IPItem from './IPItem'
import { TabItem } from '../../../../types/tab'
import { ViewExpoChecker } from '@xmly/rn-components'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'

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
  return (
    <ScrollAnalyticComp
      itemKey={`IpList_${data.title}_${data.id}`}
      onShow={handleExpo}>
      <View style={styles.container}>
        <ModuleHeader label={data.title} />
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
    marginHorizontal: xmUIHSpace(52),
    marginBottom: xmUIVSpace(60),
  },
})

export default IPList
