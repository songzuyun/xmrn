import React, { useContext, useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, useWindowDimensions, Image } from 'react-native';
import { xmCarUIEle, xmCarUIHSpace } from '../../utils/bigScreen';
import AIChannelCard from '../../components/AIChannelCard';
import { useContainerSize } from '../../context/ContainerSizeContext';
import { getItemsPerRow, ListType } from '../../utils/layoutUtils';
import useAIChannel, { AIChannelItem, FetchStatus } from '../../models/AIChannel';
import Header from '../../components/Header';
import { Touch } from '@xmly/rn-components';
import { FRAMEWORK_STATUS, useWebSocket } from '../../context/webSocketService';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { RootNavigationProps } from '../../routes/type';
import useRNImage from '../../hooks/useRNImage';
import { ThemeContext } from '../../context/themeContext';
import AgentDialogManager from '../Agent/AgentDialogManager';
import { FlashList } from '@shopify/flash-list';
import NativeLog from '../../specs/NativeLog';
import StatusBarView from '../../components/StatusBarView';
import NativeAgent from '../../specs/NativeAgent';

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
  const { type } = route.params;
  const { containerWidth } = useContainerSize();
  const [itemCount, setItemCount] = useState(3);
  const [itemWidth, setItemWidth] = useState(0);
  const { myList, recommendList, myFetchStatus, recommendFetchStatus, myListPageNo, recommendListPageNo } = useAIChannel();
  const { handleLoadMore, updateCurrentRadioType } = useWebSocket();
  const themeImages = useRNImage()
  const theme = useContext(ThemeContext);

  useEffect(() => {
    if (containerWidth) {
      NativeLog.d("aichannel_list", '容器 宽度 = ' + containerWidth)
      const count = getItemsPerRow(containerWidth, ListType.Banner)
      setItemCount(count)
      console.log('aichannel 列表 count = ' + count)

      NativeLog.d("aichannel_list", 'aichannel 列表 count = ' + count)
      
      // 计算每个项目的宽度
      const totalMargin = BANNERSPACE * (count - 1) // 间距总宽度
      const containerInnerWidth = containerWidth - xmCarUIHSpace(SIDE_PADDING) * 2 // 容器内部宽度（减去左右边距）
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / count
      setItemWidth(calculatedItemWidth)
    }
  }, [containerWidth, BANNERSPACE]);

  const handleJumpCreate = (): void => {
    NativeLog.d("aiChannel_list_detail", "调用创建AI电台 Agent。。。。。");
    // AgentDialogManager.show({ scene: '1', navigation: navigation })
    updateCurrentRadioType("subscribe")
    NativeAgent.showCreateAIChanelAgent();
  };

  if (type === 'subscribe' && myList?.length == null) {
      return null;
  }

  if (type === 'official' && recommendList?.length == null) {
      return null;
  }


  const renderItem = ({ item, index }: { item: AIChannelItem; index: number }) => {
    const isLastInRow = (index + 1) % itemCount === 0;
    const marginRight = isLastInRow ? 0 : BANNERSPACE;

    return (
      <View style={[styles.itemContainer, { width: itemWidth, marginRight }, {backgroundColor: theme.bg_color}]}>
        <AIChannelCard
          creatorUid={item.creator_uid}
          radioId={item.radio_id}
          title={item.title}
          description={item.tag}
          imageUrl={item.cover}
          radioType={item.type}
          type={type}
          width={itemWidth}
        />
      </View>
    );
  };  

  const handleEndReached = () => {
    handleLoadMore(type)
  };

  return (
    <View style={[styles.container, {backgroundColor: theme.bg_color}]}>
      <StatusBarView />
      <View style={[styles.header, {marginLeft: xmCarUIHSpace(0)}]}>
        <Header title={type === 'subscribe' ? '我的' : '推荐'} />
        {type === 'subscribe' && (
          <Touch
            style={styles.createIconTouch}
            onPress={handleJumpCreate}
          >
            <Image style={styles.createIcon} source={themeImages.ic_aichannel_create} />
          </Touch>
        )}
      </View>
      <FlashList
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
    marginLeft: xmCarUIHSpace(SIDE_PADDING),
    marginRight: xmCarUIHSpace(SIDE_PADDING),
  },
  createIconTouch: {
    width: xmCarUIEle(242),
    height: xmCarUIEle(56),
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    right: 0,
  },
  createIcon: {
    width: xmCarUIEle(242),
    height: xmCarUIEle(56),
    marginTop: xmCarUIHSpace(30),
    position: 'relative',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    right: xmCarUIHSpace(20),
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