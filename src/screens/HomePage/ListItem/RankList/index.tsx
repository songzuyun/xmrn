import { NativeModules, StyleSheet, View } from 'react-native'
import React from 'react'
import ModuleHeader from '../ModuleHeader'
import { TabContentRankList } from '../../../../types/tabContent'
import RankItem from './RankItem'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import { LIST_MAX_LENGTH } from '../../../../constants'
import eventReport from '../../../../eventReport'
import { ViewExpoChecker } from '@xmly/rn-components'
import { TabItem, TabType } from '../../../../types/tab'
import { safetyToString } from '@xmly/rn-utils'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'

type Props = {
  data: TabContentRankList
  tabData: TabItem
}

const RankList = ({ data, tabData }: Props) => {
  const handleJumpRankList = () => {
    NativeModules.Page.start('tingcar://open?msg_type=rank_group')
    eventReport.recommendRankAllClick()
  }

  const handleExpo = () => {
    if (tabData.tab_type === TabType.Recommend) {
      eventReport.recommendRankListExpo()
    } else if (tabData.tab_type === TabType.Common) {
    }
  }

  return (
    <ScrollAnalyticComp
      itemKey={`RankList_${data.title}_${data.id}`}
      onShow={handleExpo}>
      <View style={styles.container}>
        <ModuleHeader label={data.title} onPress={handleJumpRankList} />
        <View style={styles.listWrapper}>
          {data.module_data.rank_list
            .slice(0, LIST_MAX_LENGTH)
            ?.map((item, index) => {
              return (
                <RankItem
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

export default RankList
