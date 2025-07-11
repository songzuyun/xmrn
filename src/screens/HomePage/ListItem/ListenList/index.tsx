import { NativeModules, StyleSheet, View } from 'react-native'
import React, { memo } from 'react'
import ModuleHeader from '../ModuleHeader'
import { AlbumT, TabContentListenList } from '../../../../types/tabContent'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import AlbumItem from '../../../../components/AlbumItem'
import { LIST_MAX_LENGTH } from '../../../../constants'
import TrackItem from '../../../../components/TrackItem'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import { TabItem, TabType } from '../../../../types/tab'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import isEqual from 'lodash.isequal'
import {useNavigation} from "@react-navigation/native";
import {RootNavigationProps} from "../../../../routes/type";

type Props = {
  data: TabContentListenList
  tabData: TabItem
}

const ListenList = ({ data, tabData }: Props) => {
  const navigation = useNavigation<RootNavigationProps>()

  const handleJumpScenePage = () => {
    // NativeModules.Page.start(
    //   `tingcar://open?msg_type=scene&scene_title=${data.module_data.name}&scene_id=${data.module_data.id}&scene_namespace=${data.module_data.namespace}`,
    // )
    navigation.navigate('SceneListPage', {
      sceneName: data.module_data.name,
      sceneId: safetyToString(data.module_data.id),
      sceneNamespace: data.module_data.namespace
    })
    if (tabData.tab_type === TabType.Recommend) {
      eventReport.recommendListenListAllClick({
        listeningListId: safetyToString(data.module_data.scene.id),
        listening_List_data: safetyToString(data.module_data.namespace),
        listeningTitle: safetyToString(data.module_data.name),
      })
    }
  }
  const handleExpo = () => {
    if (tabData.tab_type === TabType.Recommend) {
      eventReport.recommendListenListExpo({
        listeningListId: safetyToString(data.module_data.scene.id),
        listening_List_data: safetyToString(data.module_data.namespace),
        listeningTitle: safetyToString(data.module_data.name),
        contentId: safetyToString(data.module_data.scene.id),
        specialId: safetyToString(data.module_data.scene.id),
        isDuplicateView: 'false',
      })
    }
  }

  const handleClickAlbumEventReport = (album: AlbumT) => {
    if (tabData.tab_type === TabType.Recommend) {
      eventReport.recommendListenListClick({
        contentId: safetyToString(album.id),
        listeningListId: safetyToString(data.module_data.scene.id),
        listening_List_data: safetyToString(data.module_data.namespace),
        listeningTitle: safetyToString(data.module_data.name),
        specialId: safetyToString(data.module_data.scene.id),
        albumId: safetyToString(album.id),
        albumName: safetyToString(album.title),
        trackId: safetyToString(''),
        trackName: safetyToString(''),
        positionNew: '0',
      })
    }
  }
  return (
    <ScrollAnalyticComp
      itemKey={`ListenList_${data.title}_${data.id}`}
      onShow={handleExpo}>
      <View style={styles.container}>
        <ModuleHeader label={data.title} onPress={handleJumpScenePage} />
        <View style={styles.listWrapper}>
          {data.module_data?.scene?.data?.body
            ?.slice(0, LIST_MAX_LENGTH)
            ?.map((item, index) => {
              if (item.biz_type === 'Track' && item.track) {
                return (
                  <TrackItem
                    track={item.track}
                    index={index}
                    key={index}
                    tabData={tabData}
                  />
                )
              } else if (item.biz_type === 'Album' && item.album) {
                return (
                  <AlbumItem
                    album={item.album}
                    index={index}
                    key={index}
                    handleClickEventReport={() =>
                      handleClickAlbumEventReport(item?.album as AlbumT)
                    }
                  />
                )
              } else {
                return null
              }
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

export default memo(ListenList, isEqual)
