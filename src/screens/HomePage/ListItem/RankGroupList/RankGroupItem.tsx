import { View, StyleSheet, NativeModules } from 'react-native'
import React, { memo } from 'react'
import { RankGroupItemData } from '../../../../types/tabContent'
import CoverImage from '../../../../components/CoverImage'
import { xmCarUIEle, xmCarUIFont } from '../../../../utils/bigScreen'
import { Touch } from '@xmly/rn-components'
import eventReport from '../../../../eventReport'
import eventNewReport from '../../../../eventReport/eventNewReport'
import { safetyToString } from '@xmly/rn-utils'
import { TabItem, TabType } from '../../../../types/tab'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import isEqual from 'lodash.isequal'
import { useAlbumLayout } from '../../../../context/AlbumlayoutContext'
import GlobalText from '../../../../components/GlobalText'
import { useNavigation } from "@react-navigation/native";
import { RootNavigationProps } from "../../../../routes/type";

type Props = {
  item: RankGroupItemData
  index: number
  tabData: TabItem
  moduleId?: string
  moduleName?: string
}

const RankGroupItem = ({ item, index, tabData, moduleId = '', moduleName = '' }: Props) => {
  const navigation = useNavigation<RootNavigationProps>()
  const { albumItemWidth, albumItemMargin } = useAlbumLayout();

  // jump_type： content_pool内容池、listen听单
  const handleJumpRankPage = () => {
    const { jump_type, jump_value = '', title } = item
    if (jump_type === 'listen') {
      navigation.navigate('RankDetailPage', {
        title: title,
        rank_id: jump_value,
      })
    }
    if (jump_type === 'content_pool') {
      navigation.navigate('RankDetailPage', {
        title: title,
        rank_id: jump_value,
        isContentPool: true
      })
    }
    // navigation.navigate('RankDetailPage', {
    //   title: item.rank_name,
    //   rank_id: item.rank_id
    // })
    if (tabData.tab_type === TabType.Recommend) {
      // eventReport.recommendRankGroupItemClick({
      //   rankId: safetyToString(item.rank_id),
      //   rankName: item.rank_name,
      // })
      eventNewReport.recommendPageItemClick({ cardId: moduleId, cardName: moduleName, contentName: item.rank_name, contentId: safetyToString(jump_value), jumpType: jump_type })

    } else if (tabData.tab_type === TabType.Common) {
    }
  }

  const handleRankGroupItemExpo = () => {
    const { jump_type, jump_value = '', title } = item
    eventNewReport.recommendPageItemExpo({ cardId: moduleId, cardName: moduleName, contentName: item.rank_name, contentId: safetyToString(jump_value), jumpType: jump_type })
  }

  return (
    <ScrollAnalyticComp
      itemKey={`RankGroupItem_${item.rank_name}_${item.rank_id}`}
      onShow={handleRankGroupItemExpo}>
      <Touch activeOpacity={1} onPress={handleJumpRankPage} accessibilityLabel={item.rank_name}>
        <View
          style={[
            styles.container,
            {
              width: albumItemWidth > 0 ? albumItemWidth : undefined,
              marginLeft: index === 0 ? 0 : (albumItemMargin || xmCarUIEle(28.5))
            }
          ]}
        >
          <CoverImage cover={item.cover_path} />
        </View>
      </Touch>
    </ScrollAnalyticComp>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  labelWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  maisuiIcon: {
    width: xmCarUIEle(13),
    height: xmCarUIEle(24),
  },
  label: {
    fontSize: xmCarUIFont(30),
    color: '#fff',
    textAlign: 'center',
    maxWidth: xmCarUIEle(100),
  },
  labelWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
})
export default memo(RankGroupItem, isEqual)
