import React, { useContext, useEffect, useState } from 'react';
import { View, StyleSheet, Text, Image } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import { Touch } from '@xmly/rn-components';
import IconFont from '../../components/IconFont';
import { ThemeContext } from '../../context/themeContext';
import { RootNavigationProps, RootStackParamList } from '../../routes/type';
import { FlashList } from '@shopify/flash-list';
import AIChannelCard from '../../components/AIChannelCard';
import { useContainerSize } from '../../context/ContainerSizeContext';
import { getItemsPerRow, ListType } from '../../utils/layoutUtils';
import icon_arrow_right from '../../appImages/icon_arrow_right';
import Header from '../../components/Header';
import ModuleHeader from '../HomePage/ListItem/ModuleHeader';
import icon_header_arrow from '../../appImages/icon_header_arrow';
import GlobalText from '../../components/GlobalText';
import ic_aichannel_create from '../../appImages/ic_aichannel_create';

interface AIChannel {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
}

// mock数据
const myChannels: AIChannel[] = [
  {
    id: '1',
    title: '每日新鲜事',
    description: '哪吒2被曝字幕有翻译问题',
    imageUrl: 'https://imagev2.xmcdn.com/storages/d51e-audiofreehighqps/F3/CA/GMCoOSAJlkd4AAHdiAKlEQDe.png',
    category: 'my',
  },
  {
    id: '2',
    title: '科技早知道',
    description: '未来已来!AI将带来哪些变革?',
    imageUrl: 'https://imagev2.xmcdn.com/storages/d51e-audiofreehighqps/F3/CA/GMCoOSAJlkd4AAHdiAKlEQDe.png',
    category: 'my',
  },
  {
    id: '3',
    title: '上海周末去哪玩',
    description: '上海周边游玩指南',
    imageUrl: 'https://imagev2.xmcdn.com/storages/d51e-audiofreehighqps/F3/CA/GMCoOSAJlkd4AAHdiAKlEQDe.png',
    category: 'my',
  },
  {
    id: '4',
    title: '每日新鲜事',
    description: '哪吒2被曝字幕有翻译问题',
    imageUrl: 'https://imagev2.xmcdn.com/storages/d51e-audiofreehighqps/F3/CA/GMCoOSAJlkd4AAHdiAKlEQDe.png',
    category: 'my',
  },
];

const recommendChannels: AIChannel[] = [
  {
    id: '5',
    title: '每日新鲜事',
    description: '哪吒2被曝字幕有翻译问题',
    imageUrl: 'https://imagev2.xmcdn.com/storages/d51e-audiofreehighqps/F3/CA/GMCoOSAJlkd4AAHdiAKlEQDe.png',
    category: 'recommend',
  },
  {
    id: '6',
    title: '科技早知道',
    description: '未来已来!AI将带来哪些变革?',
    imageUrl: 'https://imagev2.xmcdn.com/storages/d51e-audiofreehighqps/F3/CA/GMCoOSAJlkd4AAHdiAKlEQDe.png',
    category: 'recommend',
  },
  {
    id: '7',
    title: '上海周末去哪玩',
    description: '上海周边游玩指南',
    imageUrl: 'https://imagev2.xmcdn.com/storages/d51e-audiofreehighqps/F3/CA/GMCoOSAJlkd4AAHdiAKlEQDe.png',
    category: 'recommend',
  },
];

const MAX_ROW = 2;
const MAX_COL = 3;
const BANNERSPACE = xmCarUIHSpace(32) // banner间距
const SIDE_PADDING = xmCarUIHSpace(56);
const CARDS_PER_ROW = 3;

function chunkArray<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}

const AIChannelListPage: React.FC = () => {
  const navigation = useNavigation<RootNavigationProps>();
  const theme = useContext(ThemeContext);
  const route = useRoute<RouteProp<RootStackParamList, 'RankListPage'>>();
  const {containerWidth, containerHeight} = useContainerSize()
  const [itemsPerRow, setItemsPerRow] = useState(3) // 默认每行3个
  const [itemWidth, setItemWidth] = useState(0) // 计算得到的项目宽度
  

  // 只取前2行，每行3个
  const myRows = chunkArray(myChannels, MAX_COL).slice(0, itemsPerRow);
  const recommendRows = chunkArray(recommendChannels, MAX_COL).slice(0, itemsPerRow);

  // 用于FlashList的数据
  const listData = [
    { type: 'section', title: '我的', data: myRows },
    { type: 'section', title: '推荐', data: recommendRows },
  ];

  useEffect(() => {
    if (containerWidth) {
      const count = getItemsPerRow(containerWidth, ListType.Banner)
      console.log('banner count = ' + count)
      setItemsPerRow(count)
      
      // 计算每个项目的宽度
      const totalMargin = BANNERSPACE * (count - 1) // 间距总宽度
      const containerInnerWidth = containerWidth - SIDE_PADDING * 2 // 容器内部宽度（减去左右边距）
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / count
      setItemWidth(calculatedItemWidth)
    }
  }, [containerWidth, BANNERSPACE]);

  function handleJumpList(): void {
    throw new Error('Function not implemented.');
  }

  function handleJumpPlayer(): void {
    navigation.navigate('AIChannelPlayerPage');
  }

  const renderSection = ({ item }: { item: { type: string; title: string; data: AIChannel[][] } }) => (
    <View style={styles.sectionContainer}>
      <View>
        <Touch activeOpacity={1} onPress={handleJumpList}>
          <View style={styles.sectionTitleContainer}>
            <GlobalText style={[styles.label, { color: theme.module_title_color }]}>
              {item.title}
            </GlobalText>
            <Image style={styles.arrowIcon} source={icon_header_arrow} />
            {item.title === "我的" && <Image style={styles.createIcon} source={ic_aichannel_create} />}
          </View>
      </Touch>
      </View>
      {item.data.map((row, rowIdx) => (
        <View style={styles.row} key={rowIdx}>
          {row.map((channel, colIdx) => (
            <AIChannelCard
              key={channel.id}
              title={channel.title}
              description={channel.description}
              imageUrl={channel.imageUrl}
              onPress={handleJumpPlayer}
              onPlayPress={handleJumpPlayer}
              style={{
                width: itemWidth,
                marginRight: colIdx !== CARDS_PER_ROW - 1 ? BANNERSPACE : 0,
              }}
            />
          ))}
        </View>
      ))}
    </View>
  );

  return (
    <View style={[styles.container]}>
      <View style={styles.header}>
        <Header title={route.params?.title || 'AI频道'} />
      </View>
      <FlashList
        data={listData}
        renderItem={renderSection}
        estimatedItemSize={300}
        keyExtractor={(_, idx) => String(idx)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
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
    paddingLeft: xmCarUIHSpace(52),
    height: xmCarUIShortSpace(100),
  },
  listContent: {
    paddingBottom: xmCarUIShortSpace(40),
  },
  sectionContainer: {
    marginBottom: xmCarUIShortSpace(24),
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: xmCarUIShortSpace(44),
    paddingLeft: xmCarUIHSpace(52),
    paddingRight: xmCarUIHSpace(52),
  },
  sectionTitle: {
    fontSize: xmCarUIShortFont(36),
    fontWeight: 'bold',
    marginBottom: xmCarUIShortSpace(24),
    color: '#222',
  },
  label: {
    fontSize: xmCarUIFont(36),
    fontWeight: '500',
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
    marginLeft: 'auto',
  },
  row: {
    flexDirection: 'row',
    marginBottom: xmCarUIShortSpace(32),
    paddingHorizontal: SIDE_PADDING,
  },
});

export default AIChannelListPage; 
