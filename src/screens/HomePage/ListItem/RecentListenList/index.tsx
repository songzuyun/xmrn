import { View, StyleSheet } from 'react-native'
import React, { memo } from 'react'
import ModuleHeader from '../ModuleHeader'
import { TabContentRecentListenList } from '../../../../types/tabContent'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import { LIST_MAX_LENGTH } from '../../../../constants'
import AlbumItem from '../../../../components/AlbumItem'
import { Toast } from '@xmly/rn-sdk'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import isEqual from 'lodash.isequal'

type Props = {
  data: TabContentRecentListenList
}

const RecentListenList = ({ data }: Props) => {
  const handleJumpRecentListenList = () => {
    Toast.info('跳转到最近常听列表页')
    eventReport.recentlyListenAllClick()
  }

  const handleExpo = () => {
    eventReport.recentlyListenExpo()
  }

  const handleClickEventReport = (albumId: number) => {
    eventReport.recentlyListenClick({ albumId: safetyToString(albumId) })
  }

  return (
    <ScrollAnalyticComp
      itemKey={`RecentListenList_${data.title}_${data.id}`}
      onShow={handleExpo}>
      <View style={styles.container}>
        <ModuleHeader label={data.title} onPress={handleJumpRecentListenList} />
        <View style={styles.listWrapper}>
          {data.module_data.item_list
            ?.slice(0, LIST_MAX_LENGTH)
            .map((item, index) => {
              return (
                <AlbumItem
                  key={index}
                  album={item.album}
                  index={index}
                  handleClickEventReport={() =>
                    handleClickEventReport(item.album.id)
                  }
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

export default memo(RecentListenList, isEqual)
