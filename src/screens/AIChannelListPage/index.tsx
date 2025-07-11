import React, { useContext, useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, Text, Image, ActivityIndicator, NativeModules, ImageBackground } from 'react-native';
import { RouteProp, useNavigation, useRoute, useIsFocused } from '@react-navigation/native';
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import { Touch } from '@xmly/rn-components';
import { ThemeContext } from '../../context/themeContext';
import { RootNavigationProps, RootStackParamList } from '../../routes/type';
import { FlashList } from '@shopify/flash-list';
import AIChannelCard from '../../components/AIChannelCard';
import { useContainerSize } from '../../context/ContainerSizeContext';
import { getItemsPerRow, ListType } from '../../utils/layoutUtils';
import Header from '../../components/Header';
import icon_header_arrow from '../../appImages/icon_header_arrow';
import GlobalText from '../../components/GlobalText';
import useAIChannel, { AIChannelItem, FetchStatus } from '../../models/AIChannel';
import AgentDialogManager from '../Agent/AgentDialogManager';
import useRNImage from '../../hooks/useRNImage';
import NativeLog from '../../specs/NativeLog';
import useApp from '../../hooks/useApp';
import { useWebSocket } from '../../context/webSocketService';
import StatusBarView from '../../components/StatusBarView';
import NativePage from '../../specs/NativePage';
import NativeAgent from '../../specs/NativeAgent';
import aiChannelEventReport from '../../aiChannelEventReport';

/**
 * Represents a section in the channel list
 */
interface ChannelSection {
  readonly type: 'section';
  readonly title: string;
  readonly titletype: number;
  readonly data: Array<Array<AIChannelItem>>;
}

/**
 * Constants for layout configuration
 */
const LAYOUT_CONSTANTS = {
  MAX_ROW: 2,
  BANNERSPACE: xmCarUIHSpace(32),
  SIDE_PADDING: xmCarUIHSpace(56),
} as const;

/**
 * Splits an array into chunks of specified size
 * @param arr - Array to split
 * @param size - Size of each chunk
 * @returns Array of chunks
 */
function chunkArray<T>(arr: readonly T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}

/**
 * AI Channel List Page component
 * Displays a list of AI channels in a grid layout
 */
const AIChannelListPage: React.FC = () => {
  const { userInfo } = useApp()
  const navigation = useNavigation<RootNavigationProps>();
  const isFocused = useIsFocused();
  const theme = useContext(ThemeContext);
  const route = useRoute<RouteProp<RootStackParamList, 'RankListPage'>>();
  const { containerWidth } = useContainerSize();
  const [itemWidth, setItemWidth] = useState(0);
  const [itemCount, setItemCount] = useState(3);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const themeImages = useRNImage()
  const { updateCurrentRadioType } = useWebSocket();
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);

  const { 
    fetchMyChannels, 
    fetchRecommendChannels, 
    myList, 
    recommendList,
    myFetchStatus,
    recommendFetchStatus ,
    myListPageNo,
    recommendListPageNo,
    clearMyList
  } = useAIChannel();

  const handleCloseModal = useCallback(() => {
    setIsCreateModalVisible(false);
  }, []);

  const handleJumpCreate = useCallback((): void => {
    NativeLog.d("aichannel_list", "调用创建AI电台 Agent。。。。。");
    aiChannelEventReport.channelCreate({ currPage: "AIChannelListPage", xmRequestId: "" })
    // setIsCreateModalVisible(true);
    // 这里调用Agent进行创建AI电台
    if (!userInfo.detailInfo?.isLogin) {
      const link = 'tingcar://open?msg_type=login'
      NativePage.start(link)
    } else {
      // AgentDialogManager.show({ scene: '1', navigation: navigation })
      updateCurrentRadioType("subscribe")
      NativeAgent.showCreateAIChanelAgent();
    }
  }, [userInfo.detailInfo?.isLogin]);


  useEffect(() => {
    NativeLog.d("aichannel_list", '页面被重新挂载了。。。。。');
    aiChannelEventReport.channelListPageView({ currPage: "AIChannelListPage", xmRequestId: "" })
  }, []);

  useEffect(() => {
    if (userInfo.detailInfo?.isLogin) {
      console.log('radio_list_page fetchRecommendChannels');
      NativeLog.d("aichannel_list", 'useEffect 一直被调用');
      Promise.all([
        fetchMyChannels(false),
        fetchRecommendChannels(false)
      ]);
    }else {
      fetchRecommendChannels(false)
      clearMyList()
    }
  }, [userInfo]);

  // Process channel data into rows
  const myRows: Array<Array<AIChannelItem>> = React.useMemo(() => {
    if (!myList) return [];
    NativeLog.d("aichannel_list", 'myRows = ' + JSON.stringify(myList));
    NativeLog.d("aichannel_list", '11111myList = ' + myList);
    return chunkArray(myList, itemCount).slice(0, LAYOUT_CONSTANTS.MAX_ROW);
  }, [myList, itemCount]);
  
  const recommendRows: Array<Array<AIChannelItem>> = React.useMemo(() => {
    if (!recommendList) return [];
    return chunkArray(recommendList, itemCount).slice(0, LAYOUT_CONSTANTS.MAX_ROW);
  }, [recommendList, itemCount]);

  // Prepare data for FlashList
  const listData: ChannelSection[] = React.useMemo(() => [
    { type: 'section' as const, title: '我的', titletype: 1, data: myRows },
    { type: 'section' as const, title: '推荐', titletype: 2, data: recommendRows },
  ], [myRows, recommendRows]);

  useEffect(() => {
    if (containerWidth) {
      NativeLog.d("aichannel_list", '容器 宽度 = ' + containerWidth)
      const count = getItemsPerRow(containerWidth, ListType.Banner)
      setItemCount(count)
      console.log('aichannel 列表 count = ' + count)

      NativeLog.d("aichannel_list", 'aichannel 列表 count = ' + count)
      
      // 计算每个项目的宽度
      const totalMargin = LAYOUT_CONSTANTS.BANNERSPACE * (count - 1) // 间距总宽度
      const containerInnerWidth = containerWidth - xmCarUIHSpace(LAYOUT_CONSTANTS.SIDE_PADDING) * 2 // 容器内部宽度（减去左右边距）
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / count
      setItemWidth(calculatedItemWidth)

      NativeLog.d("aichannel_list", 'BANNERSPACE = ' + LAYOUT_CONSTANTS.BANNERSPACE + ", ")

    }
  }, [containerWidth, LAYOUT_CONSTANTS.BANNERSPACE]);

  // 如果宽度未计算完成，不渲染组件
  if (itemWidth <= 0) {
    NativeLog.d("aichannel_list", 'itemWidth <= 0, 不渲染组件');
    return null;
  }

  if (myFetchStatus === FetchStatus.loading || recommendFetchStatus === FetchStatus.loading) {
    // if (myListPageNo === 1 && recommendListPageNo === 1) {
    //   NativeModules.Log.d("aichannel_list", 'loading, 不渲染组件');
    //     return null;
    // }
  }

  const handleJumpList = (type: 'subscribe' | 'official') => {

      NativeLog.d("aichannel_list", "handleJumpList: " + myList?.length + ", " + recommendList?.length)

      if (type === 'subscribe' && (myList == undefined || myList.length < 7)) {
          return;
      }
      if (type === 'official' && (recommendList == undefined || recommendList.length < 7)) {
          return;
      }

      navigation.navigate('AIChannelListDetailPage', { type });

  };

  const renderSection = ({ item }: { item: ChannelSection }) => (
    <View style={styles.sectionContainer}>
      <View>
        <Touch activeOpacity={1} onPress={() => handleJumpList(item.titletype === 1 ? 'subscribe' : 'official')}>
          <View style={[styles.sectionTitleContainer]}>
            <View style={styles.titleWrapper}>
              <GlobalText style={[styles.label, { color: theme.module_title_color }]}> 
                {item.title}
              </GlobalText>
              {((item.titletype === 1 && myList?.length && myList.length > 6) || 
                (item.titletype === 2 && recommendList?.length && recommendList.length > 6)) && (
                <Image style={styles.arrowIcon} source={icon_header_arrow} />
              )}
            </View>
            {item.titletype === 1 && item.data.length > 0 && (
              <Touch onPress={handleJumpCreate}>
                <Image style={styles.createIcon} source={themeImages.ic_aichannel_create} />
              </Touch>
            )}
          </View>
        </Touch>
      </View>
      {item.titletype === 1 && item.data.length === 0 ? (
        <View style={styles.row}>

          <Touch onPress={handleJumpCreate} style={[styles.createItemContainer, { width: itemWidth }]}> 
            <Image 
              source={themeImages.ic_aichannel_item_create} 
              style={{ 
                width: itemWidth, 
                height: (itemWidth * xmCarUIShortFont(220)) / xmCarUIShortFont(408), // 根据图片原始宽高比计算高度
                overflow: 'hidden'
              }}
              resizeMode="cover"
            />
          </Touch>

        </View>
      ) : (
        item.data.map((row, rowIdx) => (
          <View style={styles.row} key={rowIdx}>
            {row.map((channelItem, colIdx) => (
              <AIChannelCard
                creatorUid={channelItem.creator_uid}
                key={channelItem.radio_id}
                title={channelItem.title}
                description={channelItem.tag}
                imageUrl={channelItem.cover}
                radioType={channelItem.type}
                type={channelItem.type}
                radioId={channelItem.radio_id}
                style={{
                  width: itemWidth,
                  height: xmCarUIEle(220),
                  marginRight: colIdx !== itemCount - 1 ? LAYOUT_CONSTANTS.BANNERSPACE : 0,
                }}
              />
            ))}
            {/* {item.titletype === 1 && rowIdx === 0 && row.length < itemCount && (
              <Touch onPress={handleJumpCreate} style={[styles.createItemContainer, { width: itemWidth }]}> 
                <Image 
                  source={ic_aichannel_item_create} 
                  style={[styles.createItemImage, { width: itemWidth, height: itemWidth }]} 
                  resizeMode="contain"
                />
              </Touch>
            )} */}
          </View>
        ))
      )}
    </View>
  );

  return (
    <View style={[styles.container, {backgroundColor: theme.bg_color}]}>
      <StatusBarView />
      <View style={styles.header}>
        <Header title={route.params?.title || 'AI频道'} />
      </View>
      {listData && listData.length > 0 && (
        <FlashList
          data={listData}
          renderItem={(info) => {
            NativeLog.d("aichannel_list", "FlashList 被重新渲染了。。。。。");
            return renderSection(info);
          }}
          estimatedItemSize={300}
          keyExtractor={(_, idx) => String(idx)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
      {/* <AIChannelCreateGlobalModal 
        visible={isCreateModalVisible}
        onClose={handleCloseModal}
      /> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    marginLeft: xmCarUIHSpace(52),
  },
  listContent: {
  },
  sectionContainer: {

  },
  sectionTitleContainer: {
    flexDirection: 'row',
    paddingLeft: LAYOUT_CONSTANTS.SIDE_PADDING,
    paddingRight: LAYOUT_CONSTANTS.SIDE_PADDING,
    marginBottom: xmCarUIShortSpace(28),
    height: xmCarUIEle(56),
  },
  titleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    height: '100%',
  },
  label: {
    fontSize: xmCarUIFont(36),
    fontWeight: 'bold',
    lineHeight: xmCarUIFont(44),
  },
  arrowIcon: {
    width: xmCarUIEle(16),
    height: xmCarUIEle(32),
    marginLeft: xmCarUIHSpace(8),
  },
  createIcon: {
    width: xmCarUIEle(242),
    height: xmCarUIEle(56),
  },
  row: {
    flexDirection: 'row',
    paddingHorizontal: LAYOUT_CONSTANTS.SIDE_PADDING,
    marginBottom: xmCarUIShortSpace(32),
  },
  createItemContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: xmCarUIEle(220),
    padding: 0,
  },
  createItemImage: {
    width: '100%',
    height: '100%',
  },
});

export default AIChannelListPage; 
