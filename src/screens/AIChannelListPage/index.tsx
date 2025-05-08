import React, { useContext, useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, Text, Image, ActivityIndicator, NativeModules } from 'react-native';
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
import ic_aichannel_create from '../../appImages/ic_aichannel_create';
import ic_aichannel_item_create from '../../appImages/ic_aichannel_item_create';
import useAIChannel, { AIChannelItem, FetchStatus } from '../../models/AIChannel';
import AIChannelCreateGlobalModal from '../../components/AIChannelCreateGlobalModal';
import { FRAMEWORK_STATUS, useWebSocket } from '../../context/webSocketService';

/**
 * Represents a single channel item in the UI
 */
interface ChannelUIItem {
  readonly id: number;
  readonly title: string;
  readonly description: string;
  readonly imageUrl: string;
  readonly category: string;
}

/**
 * Represents a section in the channel list
 */
interface ChannelSection {
  readonly type: 'section';
  readonly title: string;
  readonly titletype: number;
  readonly data: Array<Array<{ ui: ChannelUIItem; raw: AIChannelItem }>>;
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
 * Maps raw channel data to UI items
 * @param items - Raw channel data
 * @returns Array of UI channel items with raw data
 */
function mapToUI(items: readonly AIChannelItem[]): Array<{ ui: ChannelUIItem; raw: AIChannelItem }> {
  return items.map(item => ({
    ui: {
      id: Number(item.radio_id),
      title: item.title,
      description: item.tag,
      imageUrl: item.cover,
      category: item.type,
    },
    raw: item,
  }));
}

/**
 * AI Channel List Page component
 * Displays a list of AI channels in a grid layout
 */
const AIChannelListPage: React.FC = () => {
  const navigation = useNavigation<RootNavigationProps>();
  const isFocused = useIsFocused();
  const theme = useContext(ThemeContext);
  const route = useRoute<RouteProp<RootStackParamList, 'RankListPage'>>();
  const { containerWidth } = useContainerSize();
  const [itemWidth, setItemWidth] = useState(0);
  const [itemCount, setItemCount] = useState(3);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const { currentAIChannelItem, setCurrentAIChannelItem, loadEpisodeListInfo, aiChannelState } = useWebSocket();

  const { 
    fetchMyChannels, 
    fetchRecommendChannels, 
    myList, 
    recommendList,
    myFetchStatus,
    recommendFetchStatus 
  } = useAIChannel();

  const handleCloseModal = useCallback(() => {
    setIsCreateModalVisible(false);
  }, []);

  const handleJumpCreate = useCallback((): void => {
    NativeModules.Log.d("aichannel_list", "handleJumpCreate 被调用几次。。。。。");
    setIsCreateModalVisible(true);
  }, []);

  useEffect(() => {
    console.log('radio_list_page fetchRecommendChannels');
    NativeModules.Log.d("aichannel_list", 'useEffect 一直被调用');
    Promise.all([
      fetchMyChannels(false),
      fetchRecommendChannels(false)
    ]);
  }, []);

  // useEffect(() => {
  //   if (isFocused && aiChannelState === FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE) {
  //     NativeModules.Log.d("airadio_list", "电台列表页跳转到播放页。。。。")
  //     navigation.navigate('AIChannelPlayerPage', {"type": currentAIChannelItem.type as 'subscribe' | 'official'});
  //   }
  // }, [aiChannelState, isFocused])

  // Process channel data into rows
  const myRows: Array<Array<{ ui: ChannelUIItem; raw: AIChannelItem }>> = React.useMemo(() => {
    if (!myList) return [];
    NativeModules.Log.d("aichannel_list", 'myRows = ' + JSON.stringify(myList));
    NativeModules.Log.d("aichannel_list", '11111myList = ' + myList);
    return chunkArray(mapToUI(myList), itemCount).slice(0, LAYOUT_CONSTANTS.MAX_ROW);
  }, [myList, itemCount]);
  
  const recommendRows: Array<Array<{ ui: ChannelUIItem; raw: AIChannelItem }>> = React.useMemo(() => {
    if (!recommendList) return [];
    return chunkArray(mapToUI(recommendList), itemCount).slice(0, LAYOUT_CONSTANTS.MAX_ROW);
  }, [recommendList, itemCount]);

  // Prepare data for FlashList
  const listData: ChannelSection[] = React.useMemo(() => [
    { type: 'section' as const, title: '我的', titletype: 1, data: myRows },
    { type: 'section' as const, title: '推荐', titletype: 2, data: recommendRows },
  ], [myRows, recommendRows]);

  useEffect(() => {
    if (containerWidth) {
      NativeModules.Log.d("aichannel_list", '容器 宽度 = ' + containerWidth)
      const count = getItemsPerRow(containerWidth, ListType.Banner)
      setItemCount(count)
      console.log('aichannel 列表 count = ' + count)

      NativeModules.Log.d("aichannel_list", 'aichannel 列表 count = ' + count)
      
      // 计算每个项目的宽度
      const totalMargin = LAYOUT_CONSTANTS.BANNERSPACE * (count - 1) // 间距总宽度
      const containerInnerWidth = containerWidth - xmCarUIHSpace(LAYOUT_CONSTANTS.SIDE_PADDING) * 2 // 容器内部宽度（减去左右边距）
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / count
      setItemWidth(calculatedItemWidth)
    }
  }, [containerWidth, LAYOUT_CONSTANTS.BANNERSPACE]);

  // 如果宽度未计算完成，不渲染组件
  if (itemWidth <= 0) {
    return null;
  }

  // const isLoading = myFetchStatus === FetchStatus.loading || recommendFetchStatus === FetchStatus.loading;
  // const hasError = myFetchStatus === FetchStatus.error || recommendFetchStatus === FetchStatus.error;

  // if (isLoading) {
  //   return (
  //     <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}> 
  //       <ActivityIndicator size="large" color="#888" />
  //     </View>
  //   );
  // }

  // if (hasError) {
  //   return (
  //     <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
  //       <Text style={{ color: theme.textColor }}>加载失败，请重试</Text>
  //     </View>
  //   );
  // }

  const handleJumpList = (type: 'subscribe' | 'official') => {
    navigation.navigate('AIChannelListDetailPage', { type });
  };

  const handleJumpPlayer = (item: AIChannelItem, type: 'subscribe' | 'official'): void => {
    setCurrentAIChannelItem(item);
    navigation.navigate('AIChannelPlayerPage', {"type": item.type as 'subscribe' | 'official', "source": "list"});

  };

  const renderSection = ({ item }: { item: ChannelSection & { data: Array<Array<{ ui: ChannelUIItem; raw: AIChannelItem }>> } }) => (
    <View style={styles.sectionContainer}>
      <View>
        <Touch activeOpacity={1} onPress={() => handleJumpList(item.titletype === 1 ? 'subscribe' : 'official')}>
          <View style={styles.sectionTitleContainer}>
            <View style={styles.titleWrapper}>
              <GlobalText style={[styles.label, { color: theme.module_title_color }]}> 
                {item.title}
              </GlobalText>
              <Image style={styles.arrowIcon} source={icon_header_arrow} />
            </View>
            {item.titletype === 1 && item.data.length > 0 && (
              <Touch onPress={handleJumpCreate}>
                <Image style={styles.createIcon} source={ic_aichannel_create} />
              </Touch>
            )}
          </View>
        </Touch>
      </View>
      {item.titletype === 1 && item.data.length === 0 ? (
        <View style={styles.row}>
          <Touch onPress={handleJumpCreate} style={[styles.createItemContainer, { width: itemWidth }]}> 
            <Image 
              source={ic_aichannel_item_create} 
              style={[styles.createItemImage, { width: itemWidth, height: xmCarUIShortFont(220) }]} 
              resizeMode="contain"
            />
          </Touch>
        </View>
      ) : (
        item.data.map((row, rowIdx) => (
          <View style={styles.row} key={rowIdx}>
            {row.map(({ ui, raw }, colIdx) => (
              <AIChannelCard
                key={ui.id}
                title={ui.title}
                description={ui.description}
                imageUrl={ui.imageUrl}
                type={ui.category}
                onPress={() => handleJumpPlayer(raw, item.titletype === 1 ? 'subscribe' : 'official')}
                onPlayPress={() => handleJumpPlayer(raw, item.titletype === 1 ? 'subscribe' : 'official')}
                style={{
                  width: itemWidth,
                  marginRight: colIdx !== itemCount - 1 ? LAYOUT_CONSTANTS.BANNERSPACE : 0,
                }}
              />
            ))}
            {item.titletype === 1 && rowIdx === 0 && row.length < itemCount && (
              <Touch onPress={handleJumpCreate} style={[styles.createItemContainer, { width: itemWidth }]}> 
                <Image 
                  source={ic_aichannel_item_create} 
                  style={[styles.createItemImage, { width: itemWidth, height: itemWidth }]} 
                  resizeMode="contain"
                />
              </Touch>
            )}
          </View>
        ))
      )}
    </View>
  );

  return (
    <View style={[styles.container]}>
      <View style={styles.header}>
        <Header title={route.params?.title || 'AI频道'} />
      </View>
      {listData && listData.length > 0 && (
        <FlashList
          data={listData}
          renderItem={(info) => {
            NativeModules.Log.d("aichannel_list", "FlashList 被重新渲染了。。。。。");
            return renderSection(info);
          }}
          estimatedItemSize={300}
          keyExtractor={(_, idx) => String(idx)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
      <AIChannelCreateGlobalModal 
        visible={isCreateModalVisible}
        onClose={handleCloseModal}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    marginLeft: xmCarUIHSpace(52),
    marginTop: xmCarUIHSpace(25),
  },
  listContent: {
  },
  sectionContainer: {

  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: xmCarUIHSpace(52),
    paddingRight: xmCarUIHSpace(52),
    marginBottom: xmCarUIShortSpace(28),
    height: xmCarUIEle(56),
  },
  titleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    height: '100%',
  },
  sectionTitle: {
    fontSize: xmCarUIShortFont(36),
    fontWeight: 'bold',
    color: '#222',
  },
  label: {
    fontSize: xmCarUIFont(36),
    fontWeight: '600',
    color: '#131313',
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
  },
  createItemImage: {
    width: '100%',
    height: '100%',
  },
});

export default AIChannelListPage; 
