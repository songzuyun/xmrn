import { View, StyleSheet } from 'react-native'
import React, { memo } from 'react'
import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RootStackParamList } from '../../../../routes/type'
import ModuleHeader from '../ModuleHeader'
import { AlbumT, TabContentRankList } from '../../../../types/tabContent'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import { LIST_MAX_LENGTH } from '../../../../constants'
import AlbumItem from '../../../../components/AlbumItem'
import TrackItem from '../../../../components/TrackItem'
import { TabItem, TabType } from '../../../../types/tab'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import isEqual from 'lodash.isequal'
import { useAlbumLayout } from '../../../../context/AlbumlayoutContext'


type Props = {
  data: TabContentRankList
  tabData: TabItem
}

const RankList = ({ data, tabData }: Props) => {
  const { albumCount: count } = useAlbumLayout();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  
  const handleJumpRankList = () => {
    navigation.navigate('RankListPage', {
      title: data.title,
      rankId: data.module_data.rank_id.toString(),
      contentType: data.module_data.content_type === 2 ? 'ALBUM': 'TRACK' 
    });
  }

  const handleAlbumClick = (item: AlbumT) => {
    if (tabData.tab_type === TabType.Common) {
      eventReport.channelPageRankListItemClick({
        channelId: safetyToString(tabData.id),
        channelName: tabData.tab_name,
        rankId: safetyToString(data.module_data.rank_id),
        rankName: data.title,
        contentId: safetyToString(item.id),
      })
    }
  }
  if (data.module_data.album_list || data.module_data.track_list) {
    return (
      <View>
        <ModuleHeader label={data.title} onPress={handleJumpRankList} />
        <View style={styles.listWrapper}>
          {data.module_data.album_list
            ?.slice(0, count > 0 ? count : LIST_MAX_LENGTH)
            .map((item, index) => {
              return (
                <AlbumItem
                  key={index}
                  album={item}
                  index={index}
                  withRankNumber
                  handleClickEventReport={() => handleAlbumClick(item)}
                />
              )
            })}
          {data.module_data.track_list
            ?.slice(0, count > 0 ? count : LIST_MAX_LENGTH)
            .map((item, index) => {
              return (
                <TrackItem
                  key={index}
                  track={item}
                  index={index}
                  tabData={tabData}
                />
              )
            })}
        </View>
      </View>
    )
  } else {
    return null
  }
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

export default memo(RankList, isEqual)
