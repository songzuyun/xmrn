import React, { useContext, useEffect, useState } from 'react'
import { View, StyleSheet, FlatList, Text } from 'react-native'
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native'
import { RootStackParamList } from '../../routes/type'
import { Touch } from '@xmly/rn-components'
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIVSpace } from '../../utils/bigScreen'
import { ThemeContext } from '../../context/themeContext'
import IconFont from '../../components/IconFont'
import { getContainerWidth } from '../../utils/containerSize'
import CoverImage from '../../components/CoverImage'
import requestRankList from '../../services/requestRankList'
import { RootNavigationProps } from '../../routes/type'
import { AlbumT } from '../../types/tabContent'
import { IconMap } from '../../constants/iconMap'
import StatusBarView from '../../components/StatusBarView'

// 定义导航类型

const RankListPage = () => {
  const navigation = useNavigation<RootNavigationProps>()
  const route = useRoute<RouteProp<RootStackParamList, 'RankListPage'>>()
  const theme = useContext(ThemeContext)
  const [itemsPerRow] = useState(4)
  const [itemWidth, setItemWidth] = useState(0)
  const [loading, setLoading] = useState(false)
  const [pageNum, setPageNum] = useState(1)
  const [rankList, setRankList] = useState<AlbumT[]>([])

  useEffect(() => {
    const initLayout = async () => {
      try {
        const width = await getContainerWidth()
        // 计算每个项目的宽度
        const totalMargin = xmCarUIHSpace(40) * (itemsPerRow - 1)
        const containerInnerWidth = width - xmCarUIHSpace(52) * 2
        const calculatedItemWidth = (containerInnerWidth - totalMargin) / itemsPerRow
        setItemWidth(calculatedItemWidth)
      } catch (error) {
        console.error('获取布局信息失败', error)
      }
    }
    initLayout()
  }, [itemsPerRow])

  const fetchRankList = async () => {
    if (!route.params?.rankId || !route.params?.contentType) {
      console.log('参数错误: rankId 或 contentType 未提供')
      return
    }

    try {
      setLoading(true)
      const response = await requestRankList(route.params.rankId, route.params.contentType, pageNum)
      console.log('rankId:', route.params.rankId, 'contentType:', route.params.contentType)
      const rankListResParsed = JSON.parse(response)
      console.log('response', rankListResParsed?.title)
      console.log('response', rankListResParsed?.rank_items?.length)

      if (rankListResParsed?.rank_items) {
        const formattedList = rankListResParsed?.rank_items?.map((item: any) => {
            return ({
          play_source: item?.play_source,
          id: item?.id,
          title: item?.title,
          intro: item?.intro,
          custom_title: item?.custom_title,
          play_count: item?.play_count,
          cover: {
            small: item?.cover_small,
            middle: {
              url: item?.cover_middle
            },
            large: {
              url: item?.cover_large
            }
          },
          description: item?.description,
          subscript_configs: item?.subscript_configs
        })})

        setRankList(prevList => [...prevList, ...formattedList])
        console.log('formattedList', formattedList.length)
      }
    } catch (error) {
      console.error('获取排行榜数据失败:', error)
    } finally {
      setLoading(false)
      setPageNum(pageNum + 1)
    }
  }

  useEffect(() => {
    fetchRankList()
  }, [route.params?.rankId, route.params?.contentType])

  const renderItem = ({ item, index }: { item: AlbumT; index: number }) => (
    <View style={[
      styles.itemContainer,
      { width: itemWidth },
      index % itemsPerRow !== itemsPerRow - 1 && { marginRight: xmCarUIHSpace(40) }
    ]}>
      <Touch activeOpacity={0.8}>
        <View>
          <CoverImage
            cover={item.cover.large.url || item.cover.middle.url}
            playCount={item.play_count}
            withRankNumber
            rankNumber={index + 1}
          />
          <Text
            style={[styles.title, { color: theme.item_title_color }]}
            numberOfLines={2}>
            {item.title}
          </Text>
        </View>
      </Touch>
    </View>
  )

  return (
    <View style={[styles.container, { backgroundColor: theme.bg_color }]}>
      <StatusBarView />
      <View style={styles.header}>
        <Touch
          style={styles.backButton}
          accessibilityLabel="返回"
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}>
          <IconFont iconName={IconMap.back} style={[styles.backIcon, { color: theme.item_title_color }]} />
        </Touch>
        <Text style={[styles.headerTitle, { color: theme.item_title_color }]}>
          {route.params?.title || '排行榜'}
        </Text>
      </View>

      <FlatList
        data={rankList}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        numColumns={itemsPerRow}
        contentContainerStyle={styles.listContainer}
        onRefresh={fetchRankList}
        refreshing={loading}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: xmCarUIHSpace(52),
    height: xmCarUIVSpace(120),
  },
  backButton: {
    padding: xmCarUIEle(10),
  },
  backIcon: {
    fontSize: xmCarUIFont(32),
  },
  headerTitle: {
    fontSize: xmCarUIFont(32),
    marginLeft: xmCarUIHSpace(20),
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: xmCarUIHSpace(52),
    paddingBottom: xmCarUIVSpace(40),
  },
  itemContainer: {
    marginBottom: xmCarUIVSpace(40),
  },
  title: {
    fontSize: xmCarUIFont(24),
    marginTop: xmCarUIVSpace(12),
    lineHeight: xmCarUIFont(32),
  },
})

export default RankListPage
