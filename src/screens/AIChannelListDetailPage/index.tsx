import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, useWindowDimensions, Image } from 'react-native';
import { xmCarUIEle, xmCarUIHSpace } from '../../utils/bigScreen';
import { NativeModules } from 'react-native';
import AIChannelCard from '../../components/AIChannelCard';
import { useContainerSize } from '../../context/ContainerSizeContext';
import { getItemsPerRow, ListType } from '../../utils/layoutUtils';
import useAIChannel, { AIChannelItem } from '../../models/AIChannel';
import Header from '../../components/Header';
import { Touch } from '@xmly/rn-components';
import ic_aichannel_create from '../../appImages/ic_aichannel_create';
import { FRAMEWORK_STATUS, useWebSocket } from '../../context/webSocketService';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { RootNavigationProps } from '../../routes/type';

interface AIChannelListDetailPageProps {
  route: {
    params: {
      type: 'subscribe' | 'official';
    };
  };
}

const BANNERSPACE = xmCarUIHSpace(32);
const SIDE_PADDING = xmCarUIHSpace(56);

const AIChannelListDetailPage: React.FC<AIChannelListDetailPageProps> = ({ route }) => {
  const navigation = useNavigation<RootNavigationProps>();
  const isFocused = useIsFocused();
  const { type } = route.params;
  const { containerWidth } = useContainerSize();
  const [itemCount, setItemCount] = useState(3);
  const [itemWidth, setItemWidth] = useState(0);
  const { myList, recommendList } = useAIChannel();
  const { handleLoadMore } = useWebSocket();
  const { setCurrentAIChannelItem, loadEpisodeListInfo, aiChannelState } = useWebSocket();

  useEffect(() => {
    if (containerWidth) {
      NativeModules.Log.d("aichannel_list", '容器 宽度 = ' + containerWidth)
      const count = getItemsPerRow(containerWidth, ListType.Banner)
      setItemCount(count)
      console.log('aichannel 列表 count = ' + count)

      NativeModules.Log.d("aichannel_list", 'aichannel 列表 count = ' + count)
      
      // 计算每个项目的宽度
      const totalMargin = BANNERSPACE * (count - 1) // 间距总宽度
      const containerInnerWidth = containerWidth - xmCarUIHSpace(SIDE_PADDING) * 2 // 容器内部宽度（减去左右边距）
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / count
      setItemWidth(calculatedItemWidth)
    }
  }, [containerWidth, BANNERSPACE]);

  // useEffect(() => {
  //   if (isFocused && aiChannelState === FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE) {
  //     NativeModules.Log.d("airadio_list", "电台列表详情页跳转到播放页。。。。")
  //     navigation.navigate('AIChannelPlayerPage', {"type": type});
  //   }
  // }, [aiChannelState, isFocused])

  const handleJumpCreate = (): void => {
    
  };

  const handleJumpPlayer = (item: AIChannelItem, type: 'subscribe' | 'official'): void => {
    setCurrentAIChannelItem(item);
    loadEpisodeListInfo(item.radio_id);
  };

  const renderItem = ({ item, index }: { item: AIChannelItem; index: number }) => {
    const isLastInRow = (index + 1) % itemCount === 0;
    const marginRight = isLastInRow ? 0 : BANNERSPACE;

    return (
      <View style={[styles.itemContainer, { width: itemWidth, marginRight }]}>
        <AIChannelCard
          creatorUid={item.creator_uid}
          radioId={item.radio_id}
          title={item.title}
          description={item.tag}
          imageUrl={item.cover}
          type={type}
          width={itemWidth}
          onPress={() => handleJumpPlayer(item, type)}
        />
      </View>
    );
  };

  const handleEndReached = () => {
    handleLoadMore(type)
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Header title={type === 'subscribe' ? '我的' : '推荐'} />
        {type === 'subscribe' && (
          <Touch
            style={{ justifyContent: 'center', alignItems: 'center', alignSelf: 'center', height: xmCarUIEle(56) }}
            onPress={handleJumpCreate}
          >
            <Image style={styles.createIcon} source={ic_aichannel_create} />
          </Touch>
        )}
      </View>
      <FlatList
        key={itemCount}
        data={type === 'subscribe' ? myList : recommendList}
        renderItem={renderItem}
        keyExtractor={item => item.radio_id}
        numColumns={itemCount}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: xmCarUIHSpace(SIDE_PADDING),
    marginTop: xmCarUIHSpace(40),
  },
  createIconTouch: {
    width: xmCarUIEle(242),
    height: xmCarUIEle(56),
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    right: 0,
    bottom: 0,
  },
  createIcon: {
    width: xmCarUIEle(242),
    height: xmCarUIEle(56),
    position: 'absolute',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    right: 0,
    bottom: 0,
  },
  title: {
    fontSize: xmCarUIHSpace(32),
    fontWeight: '600',
    color: '#2C2C3C',
  },
  listContainer: {
    paddingHorizontal: xmCarUIHSpace(SIDE_PADDING),
    marginTop: xmCarUIHSpace(20),
  },
  itemContainer: {
    marginBottom: BANNERSPACE,
  },
});

export default AIChannelListDetailPage; 