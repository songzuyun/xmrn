import { StyleSheet, View, LayoutChangeEvent } from 'react-native'
import React, { memo, useEffect, useState } from 'react'
import ModuleHeader from '../ModuleHeader'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import MediaCard from '../../../../components/MediaCard'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import isEqual from 'lodash.isequal'
import { NativeModules } from 'react-native'
import { getContainerWidth } from '../../../../utils/containerSize'
import { ListType, getItemsPerRow } from '../../../../utils/layoutUtils'
import { safetyToString } from '@xmly/rn-utils'
import eventReport from '../../../../eventReport'
import AlbumItem from '../../../../components/AlbumItem'
import { LIST_MAX_LENGTH } from '../../../../constants'
import { TabContentListenList } from '../../../../types/tabContent'
import { TabItem, TabType } from '../../../../types/tab'

type Props = {
  data: TabContentListenList
  tabData: TabItem
}

const MediaCardList = ({ data, tabData }: Props) => {
  const [itemsPerRow, setItemsPerRow] = useState(2); // 默认每行2个
  const [totalItems, setTotalItems] = useState(4); // 默认总共显示4个
  const [hasTrackItems, setHasTrackItems] = useState(false); // 是否有Track类型数据
  const [hasAlbumItems, setHasAlbumItems] = useState(false); // 是否有Album类型数据
  
  useEffect(() => {
    // 组件加载时获取容器宽度并计算每行展示项数
    initLayout();
    checkItemTypes();
  }, []);
  
  // 检查数据类型
  const checkItemTypes = () => {
    const items = data.module_data.scene.data.body || [];
    setHasTrackItems(items.some(item => item.biz_type === 'Track' && item.track));
    setHasAlbumItems(items.some(item => item.biz_type === 'Album' && item.album));
  };
  
  const initLayout = async () => {
    try {
      const width = await getContainerWidth();
      const count = getItemsPerRow(width, ListType.Media_Card);
      setItemsPerRow(count);
      // 总展示数为每行数 * 2行
      setTotalItems(count * 2);
    } catch (error) {
      console.error('获取布局信息失败', error);
    }
  };
  
  const handleJumpScenePage = () => {
    NativeModules.Page.start(
      `tingcar://open?msg_type=scene&scene_title=${data.module_data.name}&scene_id=${data.module_data.id}&scene_namespace=${data.module_data.namespace}`,
    )
    if (tabData.tab_type === TabType.Recommend) {
      eventReport.recommendListenListAllClick({
        listeningListId: safetyToString(data.module_data.scene.id),
        listening_List_data: safetyToString(data.module_data.namespace),
        listeningTitle: safetyToString(data.module_data.name),
      })
    }
  }
  
  const handleExpo = () => {
    // 曝光上报
    if (tabData.tab_type === TabType.Recommend) {
      eventReport.recommendListenListExpo({
        listeningListId: safetyToString(data.module_data.scene.id),
        listening_List_data: safetyToString(data.module_data.namespace),
        listeningTitle: safetyToString(data.module_data.name),
        exploreType: 'commendPage',
        isDuplicateView: 'false',
      })
    }
  }
  
  // 处理专辑点击上报
  const handleAlbumClickEventReport = (album: any) => {
    if (tabData.tab_type === TabType.Recommend) {
      eventReport.recommendListenListClick({
        contentId: safetyToString(album.id),
        listeningListId: safetyToString(data.module_data.scene.id),
        listening_List_data: safetyToString(data.module_data.namespace),
        listeningTitle: safetyToString(data.module_data.name),
      })
    }
  }
  
  // 渲染专辑列表（单行）
  const renderAlbumList = () => {
    const items = data.module_data.scene.data.body || [];
    const albumItems = items.filter(item => item.biz_type === 'Album' && item.album);
    
    if (albumItems.length === 0) return null;
    
    return (
      <View style={styles.albumsRow}>
        {albumItems
          .slice(0, LIST_MAX_LENGTH)
          .map((item, index) => (
            <AlbumItem
              key={`album-${index}-${item.album?.id || index}`}
              album={item.album}
              index={index}
              handleClickEventReport={() => handleAlbumClickEventReport(item.album)}
            />
          ))}
      </View>
    );
  };
  
  // 渲染Track列表（两行）
  const renderTrackRows = () => {
    const items = data.module_data.scene.data.body || [];
    const trackItems = items.filter(item => item.biz_type === 'Track' && item.track);
    
    if (trackItems.length === 0) return null;
    
    const rows = [];
    
    // 限制总数不超过totalItems
    const limitedItems = trackItems.slice(0, totalItems);
    
    // 将数据分成两行
    for (let rowIndex = 0; rowIndex < 2; rowIndex++) {
      const rowItems = limitedItems.slice(rowIndex * itemsPerRow, (rowIndex + 1) * itemsPerRow);
      
      if (rowItems.length > 0) {
        rows.push(
          <View key={`row-${rowIndex}`} style={styles.row}>
            {rowItems.map((item, index) => {
              // 确保item.track存在
              if (!item.track) return null;
              // 获取专辑标题
              return (
                <View 
                  key={`item-${index}-${item.ref_id || index}`} 
                  style={[
                    styles.itemContainer,
                    index < rowItems.length - 1 && { marginRight: xmUIHSpace(32) } // 最后一个元素不需要右边距
                  ]}
                >
                  <MediaCard
                    track={item.track}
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
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrapper: {
    marginHorizontal: xmUIHSpace(52),
    marginBottom: xmUIVSpace(60),
  },
  row: {
    flexDirection: 'row',
    marginBottom: xmUIVSpace(32), // 行间距
  },
  albumsRow: {
    flexDirection: 'row',
    marginBottom: xmUIVSpace(32),
  },
  itemContainer: {
    flex: 1,
  }
})

export default memo(MediaCardList, isEqual) 