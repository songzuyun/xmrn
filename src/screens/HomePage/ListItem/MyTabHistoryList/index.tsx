import { Image, NativeModules, StyleSheet, View } from 'react-native'
import React, { memo } from 'react'
import { TabContentHistoryList, TrackT } from '../../../../types/tabContent'
import { xmCarUIEle, xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import ModuleHeader from '../ModuleHeader'
import AlbumItem from '../../../../components/AlbumItem'
import CommonView from '../../../../components/CommonView'
import no_subscribe from '../../../../appImages/no_subscribe'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import isEqual from 'lodash.isequal'
import NativePage from '../../../../specs/NativePage'

type Props = {
  data: TabContentHistoryList
}

const MyTabHistoryList = ({ data }: Props) => {
  const handleJumpHistoryPage = () => {
    NativePage.start('tingcar://open?msg_type=history')
    eventReport.myPageHistoryAllClick()
  }

  const handleExpo = () => {
    eventReport.myPageHistoryListExpo()
  }

  const handleTrackClick = (track: TrackT) => {
    eventReport.myPageHistoryItemClick({ trackId: safetyToString(track.id) })
  }

  return (
    <ScrollAnalyticComp
      itemKey={`MyTabHistoryList_${data.title}_${data.id}`}
      onShow={handleExpo}>
      <View style={styles.container}>
        <ModuleHeader label='我的历史' onPress={handleJumpHistoryPage} />
        <View style={styles.listWrapper}>
          {data?.module_data?.item_list.length > 0 ? (
            data?.module_data?.item_list
              .filter((item) => item.album)
              .map((item, index) => {
                return (
                  <AlbumItem
                    key={item.album.id}
                    album={item.album}
                    index={index}
                    handleClickEventReport={() => handleTrackClick(item.track)}
                  />
                )
              })
          ) : (
            <View style={{ flex: 1 }}>
              <CommonView
                label='暂无听书数据'
                renderImage={() => {
                  return (
                    <Image
                      style={{
                        width: xmCarUIEle(164),
                        height: xmCarUIEle(121),
                        marginBottom: xmCarUIEle(12),
                      }}
                      source={no_subscribe}
                    />
                  )
                }}
              />
            </View>
          )}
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
    minHeight: xmCarUIEle(268),
  },
})

export default memo(MyTabHistoryList, isEqual)
