import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, useWindowDimensions, Image } from 'react-native';
import { xmCarUIEle, xmCarUIHSpace } from '../../utils/bigScreen';
import { NativeModules } from 'react-native';
import AIChannelCard from '../../components/AIChannelCard';
import GlobalText from '../../components/GlobalText';
import { useContainerSize } from '../../context/ContainerSizeContext';
import { getItemsPerRow, ListType } from '../../utils/layoutUtils';
import useAIChannel from '../../models/AIChannel';
import Header from '../../components/Header';
import { Touch } from '@xmly/rn-components';
import ic_aichannel_create from '../../appImages/ic_aichannel_create';

interface AIChannelListDetailPageProps {
  route: {
    params: {
      type: 'subscript' | 'official';
    };
  };
}

interface ChannelItem {
  radio_id: string;
  title: string;
  tag: string;
  cover: string;
}

// const sampleData: ChannelItem[] = [
//   {
//     id: '1',
//     title: '每天十分钟',
//     description: '1',
//     imageUrl: 'https://imagev2.xmcdn.com/storages/d51e-audiofreehighqps/F3/CA/GMCoOSAJlkd4AAHdiAKlEQDe.png',
//   },
//   {
//     id: '2',
//     title: '精彩不停',
//     description: '2',
//     imageUrl: 'https://imagev2.xmcdn.com/storages/d51e-audiofreehighqps/F3/CA/GMCoOSAJlkd4AAHdiAKlEQDe.png',
//   },
//   // ... 添加更多示例数据
// ];

const BANNERSPACE = xmCarUIHSpace(32);
const SIDE_PADDING = xmCarUIHSpace(56);

const AIChannelListDetailPage: React.FC<AIChannelListDetailPageProps> = ({ route }) => {
  const { type } = route.params;
  const { containerWidth } = useContainerSize();
  const [itemCount, setItemCount] = useState(3);
  const [itemWidth, setItemWidth] = useState(0);
  const { myList, recommendList } = useAIChannel();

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

  const handleJumpCreate = (): void => {
    
  };

  const renderItem = ({ item, index }: { item: ChannelItem; index: number }) => {
    const isLastInRow = (index + 1) % itemCount === 0;
    const marginRight = isLastInRow ? 0 : BANNERSPACE;

    return (
      <View style={[styles.itemContainer, { width: itemWidth, marginRight }]}>
        <AIChannelCard
          title={item.title}
          description={item.tag}
          imageUrl={item.cover}
          type={type}
          width={itemWidth}
          onPress={() => {
            // TODO: Handle card press
          }}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Header title={type === 'subscript' ? '我的' : '推荐'} />
        {type === 'subscript' && (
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
        data={type === 'subscript' ? myList : recommendList}
        renderItem={renderItem}
        keyExtractor={item => item.radio_id}
        numColumns={itemCount}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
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