import { Image, StyleSheet, View, NativeModules } from 'react-native'
import React, { memo } from 'react'
import { AlbumT, TabContentSubscribeList } from '../../../../types/tabContent'
import ModuleHeader from '../ModuleHeader'
import { xmCarUIEle, xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import AlbumItem from '../../../../components/AlbumItem'
import CommonView from '../../../../components/CommonView'
import no_subscribe from '../../../../appImages/no_subscribe'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import isEqual from 'lodash.isequal'
import NativePage from '../../../../specs/NativePage'

type Props = {
  data: TabContentSubscribeList
}

const MyTabSubscribeList = ({ data }: Props) => {
  const handleJumpSubscribePage = () => {
    NativePage.start('tingcar://open?msg_type=subscription')
    eventReport.myPageSubscriptionAllClick()
  }

  const handleExpo = () => {
    eventReport.myPageSubscriptionListExpo()
  }

  const handleAlbumClick = (album: AlbumT) => {
    eventReport.myPageSubscriptionItemClick({
      albumId: safetyToString(album.id),
    })
  }

  return (
    <ScrollAnalyticComp
      itemKey={`MyTabSubscribeList_${data.title}_${data.id}`}
      onShow={handleExpo}>
      <View style={styles.container}>
        <ModuleHeader label='我的订阅' onPress={handleJumpSubscribePage} />
        <View style={styles.listWrapper}>
          {data?.module_data?.item_list.length > 0 ? (
            data?.module_data?.item_list.map((item, index) => {
              const album = item as AlbumT
              return (
                <AlbumItem
                  key={album.id}
                  album={album}
                  index={index}
                  handleClickEventReport={() => handleAlbumClick(album)}
                />
              )
            })
          ) : (
            <View style={{ flex: 1 }}>
              <CommonView
                label='暂无订阅数据'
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

export default memo(MyTabSubscribeList, isEqual)
