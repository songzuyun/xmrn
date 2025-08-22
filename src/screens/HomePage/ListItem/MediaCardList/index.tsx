import { StyleSheet, View, LayoutChangeEvent } from 'react-native'
import React, { memo, useEffect, useState, useRef } from 'react'
import ModuleHeader from '../ModuleHeader'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import MediaCard from '../../../../components/MediaCard'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import isEqual from 'lodash.isequal'
import { NativeModules } from 'react-native'
import { ListType, getItemsPerRow } from '../../../../utils/layoutUtils'
import { safetyToString } from '@xmly/rn-utils'
import eventReport from '../../../../eventReport'
import eventNewReport from '../../../../eventReport/eventNewReport'
import AlbumItem from '../../../../components/AlbumItem'
import { LIST_MAX_LENGTH } from '../../../../constants'
import { TabContentListenList } from '../../../../types/tabContent'
import { TabItem, TabType } from '../../../../types/tab'
import { useAlbumLayout } from '../../../../context/AlbumlayoutContext'
import { useContainerSize } from '../../../../context/ContainerSizeContext'
import { useNavigation } from "@react-navigation/native";
import { RootNavigationProps } from "../../../../routes/type";
import { getListenList } from "../../../../services/api";

type Props = {
  data: TabContentListenList
  tabData: TabItem
}

const MediaCardList = ({ data, tabData }: Props) => {
  const navigation = useNavigation<RootNavigationProps>()
  const { albumCount: count } = useAlbumLayout();
  const [itemsPerRow, setItemsPerRow] = useState(2); // 默认每行2个
  const [totalItems, setTotalItems] = useState(4); // 默认总共显示4个
  const [hasTrackItems, setHasTrackItems] = useState(false); // 是否有Track类型数据
  const [hasAlbumItems, setHasAlbumItems] = useState(false); // 是否有Album类型数据
  const [list, setList] = useState([]); // 听单内容
  const [itemWidth, setItemWidth] = useState(300); // 设置合理的初始值，避免初始为0导致不渲染
  const isMounted = useRef(true); // 添加一个引用来跟踪组件是否已挂载
  const { containerWidth, isLoading } = useContainerSize();

  useEffect(() => {
    // 组件加载时检查数据类型
    checkItemTypes();

    // 请求听单数据（模板里没有给）
    fetchListenData()

    // 组件卸载时的清理函数
    return () => {
      isMounted.current = false; // 标记组件已卸载
    };
  }, [data.id]);

  // 更新布局相关的状态
  useEffect(() => {
    if (!isLoading && containerWidth && isMounted.current) {
      const count = getItemsPerRow(containerWidth, ListType.Media_Card);

      setItemsPerRow(count);
      // 总展示数为每行数 * 2行
      setTotalItems(count * 2);
      console.log('initLayout count = ' + count)

      // 计算每个项目的宽度
      const totalMargin = xmCarUIHSpace(32) * (count - 1); // 间距总宽度
      const containerInnerWidth = containerWidth - xmCarUIHSpace(52) * 2; // 容器内部宽度（减去左右边距）
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / count;

      setItemWidth(calculatedItemWidth);
    }
  }, [containerWidth, isLoading]);

  console.log('data.id = ' + data.id)
  console.log('data.module_data.id = ' + data.module_data.id)

  const fetchListenData = async () => {
    const { jump_value } = data
    const res = await getListenList({ page: 1, limit: 5, ids: safetyToString(jump_value) })
    console.log('------res', res);
    const result = res.data[jump_value]['listens']
    setList(result)
  }

  // 检查数据类型
  const checkItemTypes = () => {
    console.log('data.id 2222 = ' + data.id)
    if (!data || !data.module_data || !data.module_data.scene || !data.module_data.scene.data) {
      return;
    }
    console.log('data.id 3333 = ' + data.id)
    console.log('data.module_data.id 2222 = ' + data.module_data.id)

    const items = data.module_data.scene.data.body || [];
    if (isMounted.current) { // 确保组件仍然挂载时才更新状态
      // setHasTrackItems(items.some(item => item.biz_type === 'Track' && item.track));
      // setHasAlbumItems(items.some(item => item.biz_type === 'Album' && item.album));
      setHasTrackItems(data.media_type == 'Track');
      setHasAlbumItems(data.media_type == 'Album');
    }
  };

  const handleJumpScenePage = () => {
    if (!data || !data.module_data) return;

    // NativeModules.Page.start(
    //     `tingcar://open?msg_type=scene&scene_title=${data.module_data.name}&scene_id=${data.module_data.id}&scene_namespace=${data.module_data.namespace}`,
    // )
    navigation.navigate('SceneListPage', {
      sceneName: data.title,
      sceneId: safetyToString(data.jump_value),
      sceneNamespace: data.module_data.namespace
    })
    if (tabData.tab_type === TabType.Recommend) {
      // eventReport.recommendListenListAllClick({
      //   listeningListId: safetyToString(data.module_data.scene?.id),
      //   listening_List_data: safetyToString(data.module_data.namespace),
      //   listeningTitle: safetyToString(data.module_data.name),
      // })
      eventNewReport.recommendPageCardClick({ cardId: safetyToString(data.id), cardName: data.title })
    }
  }

  const handleExpo = () => {
    if (!data || !data.module_data) return;

    // 曝光上报
    if (tabData.tab_type === TabType.Recommend) {
      // eventReport.recommendListenListExpo({
      //   listeningListId: safetyToString(data.module_data.scene?.id),
      //   listening_List_data: safetyToString(data.module_data.namespace),
      //   listeningTitle: safetyToString(data.module_data.name),
      //   specialId: safetyToString(data.module_data.scene?.id),
      //   contentId: safetyToString(data.module_data.scene?.id),
      //   isDuplicateView: 'false',
      // })
      eventNewReport.recommendPageCardExpo({ cardId: safetyToString(data.id), cardName: data.title })
    }
  }

  // 处理专辑点击上报
  const handleAlbumClickEventReport = (album: any) => {
    if (!data || !data.module_data) return;

    if (tabData.tab_type === TabType.Recommend) {
      eventReport.recommendListenListClick({
        contentId: safetyToString(album.id),
        listeningListId: safetyToString(data.module_data.scene?.id),
        listening_List_data: safetyToString(data.module_data.namespace),
        listeningTitle: safetyToString(data.module_data.name),
        specialId: safetyToString(data.module_data.scene?.id),
        albumId: safetyToString(album.id),
        albumName: safetyToString(album.title),
        trackId: safetyToString(''),
        trackName: safetyToString(''),
        positionNew: '0',
      })
    }
  }

  // 渲染专辑列表（单行）
  const renderAlbumList = () => {
    // if (!data || !data.module_data || !data.module_data.scene || !data.module_data.scene.data) {
    //   return null;
    // }
    // const items = data.module_data.scene.data.body || [];
    // const albumItems = items.filter(item => item.biz_type === 'Album' && item.album);
    // if (albumItems.length === 0) return null;
    if (!data || list.length === 0) {
      return null;
    }
    const albumItems = list;
    return (
      <View style={styles.albumsRow}>
        {albumItems
          .slice(0, count)
          .map((item: any, index) => (
            <AlbumItem
              key={`album-${index}-${item.album_id || index}`}
              album={item || undefined}
              index={index}
              handleClickEventReport={() => handleAlbumClickEventReport(item)}
              moduleId={safetyToString(data.id)}
              moduleName={data.title}
            />
          ))}
      </View>
    );
  };

  // 渲染Track列表（两行）
  const renderTrackRows = () => {
    // if (!data || !data.module_data || !data.module_data.scene || !data.module_data.scene.data || itemWidth === 0) {
    //   return null;
    // }

    // const items = data.module_data.scene.data.body || [];
    // const trackItems = items.filter(item => item.biz_type === 'Track' && item.track);
    // console.log('data.module_data.id = ' + data.module_data.id)
    // console.log('trackItems.length = ' + trackItems.length)
    // if (trackItems.length === 0) return null;

    if (!data || list.length === 0) {
      return null;
    }
    const trackItems = list
    const rows = [];

    // 限制总数，如果总数小于totalItems，则使用实际数量
    const limitedItems = trackItems.slice(0, totalItems);

    console.log('limitedItems length = ' + limitedItems.length);

    // 计算实际需要的行数
    const actualRows = Math.ceil(limitedItems.length / itemsPerRow);

    // 将数据按照每行容量分配
    for (let rowIndex = 0; rowIndex < actualRows; rowIndex++) {
      const rowItems = limitedItems.slice(rowIndex * itemsPerRow, (rowIndex + 1) * itemsPerRow);

      if (rowItems.length > 0) {
        rows.push(
          <View
            key={`row-${rowIndex}`}
            style={[
              styles.row,
              // 如果有两行且当前是第一行，添加下边距
              actualRows === 2 && rowIndex === 0 && { marginBottom: xmCarUIVSpace(32) }
            ]}
          >
            {rowItems.map((item: any, index: number) => {
              return (
                <View
                  key={`item-${index}-${item.id || index}`}
                  style={[
                    { width: itemWidth },
                    index < rowItems.length - 1 && { marginRight: xmCarUIHSpace(32) } // 最后一个元素不需要右边距
                  ]}
                >
                  <MediaCard
                    track={item}
                    activeOpacity={1}
                    moduleId={safetyToString(data.id)}
                    moduleName={data.title}
                  />
                </View>
              );
            })}
          </View>
        );
      }
    }

    return rows;
  };

  return (
    <>
      {(hasAlbumItems || hasTrackItems) && (
        <ScrollAnalyticComp
          itemKey={`MediaCardList_${data.title}_${data.id}`}
          onShow={handleExpo}>
          <View style={styles.container}>
            <ModuleHeader label={data.title} onPress={handleJumpScenePage} />
            <View style={styles.listWrapper}>
              {hasAlbumItems && renderAlbumList()}
              {hasTrackItems && renderTrackRows()}
            </View>
          </View>
        </ScrollAnalyticComp>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrapper: {
    marginHorizontal: xmCarUIHSpace(52),
    marginBottom: xmCarUIVSpace(48),
  },
  row: {
    flexDirection: 'row',
    // marginBottom: xmCarUIVSpace(32), // 行间距
  },
  albumsRow: {
    flexDirection: 'row',
    // marginBottom: xmCarUIVSpace(32),
  }
})

export default memo(MediaCardList, isEqual)
