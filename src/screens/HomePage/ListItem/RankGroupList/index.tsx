import { NativeModules, StyleSheet, View } from 'react-native'
import React, { memo } from 'react'
import ModuleHeader from '../ModuleHeader'
import { TabContentRankGroupList } from '../../../../types/tabContent'
import RankGroupItem from './RankGroupItem'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import { LIST_MAX_LENGTH } from '../../../../constants'
import eventReport from '../../../../eventReport'
import eventNewReport from '../../../../eventReport/eventNewReport'
import { TabItem, TabType } from '../../../../types/tab'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import isEqual from 'lodash.isequal'
import { useAlbumLayout } from '../../../../context/AlbumlayoutContext'
import { useNavigation } from "@react-navigation/native";
import { RootNavigationProps } from "../../../../routes/type";
import { hitSlop, safetyToString, xmUIHSpace } from '@xmly/rn-utils'

type Props = {
  data: TabContentRankGroupList
  tabData: TabItem
}

const RankGroupList = ({ data, tabData }: Props) => {
  const navigation = useNavigation<RootNavigationProps>()
  const { albumCount: count, albumItemMargin } = useAlbumLayout();

  const handleJumpRankList = () => {
    // NativeModules.Page.start(
    //   `tingcar://open?msg_type=rank_group&title=${data.title}&group_type=${data.module_data.group_type}`,
    // )
    navigation.navigate('RankAllPage', {
      title: data.title,
      groupType: data.module_data.group_type,
    })
    eventReport.recommendRankGroupMoreClick()
  }

  const handleExpo = () => {
    if (tabData.tab_type === TabType.Recommend) {
      // eventReport.recommendRankGroupExpo({
      //   exploreType: '1',
      // })
      eventNewReport.recommendPageCardExpo({ cardId: safetyToString(data.id), cardName: data.title })
    } else if (tabData.tab_type === TabType.Common) {
    }
  }

  return (
    <ScrollAnalyticComp
      itemKey={`RankGroupList_${data.title}_${data.id}`}
      onShow={handleExpo}>
      <View style={styles.container}>
        {/* <ModuleHeader label={data.title} onPress={handleJumpRankList} /> */}
        <ModuleHeader label={data.title} />
        <View style={styles.listWrapper}>
          {data.module_data.rank_list
            .slice(0, count > 0 ? count : LIST_MAX_LENGTH)
            ?.map((item, index) => {
              return (
                <RankGroupItem
                  key={index}
                  item={item}
                  index={index}
                  tabData={tabData}
                  moduleId={safetyToString(data.id)}
                  moduleName={data.title}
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

export default memo(RankGroupList, isEqual)
