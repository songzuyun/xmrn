import {
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import React, { useContext, useEffect, useRef, useState } from 'react'
import {
  ScrollAnalyticWapper,
  ScrollEventSender,
} from '@xmly/react-native-page-analytics'
import Header from '../../components/Header'
import { AlbumListPageNavigationProp } from '../../routes/type'
import { ThemeContext } from '../../context/themeContext'
import requestAlbumList from '../../services/requestAlbumList'
import { FetchStatus } from '../../types/fetchStatus'
import { FlashList } from '@shopify/flash-list'
import { xmCarUIEle } from '../../utils/bigScreen'
import { AlbumT } from '../../types/tabContent'
import { CardContentData, CardContentType } from '../../types/cardContent'
import AlbumItem from './AlbumItem'
import ListFooter from './ListFooter'
import { InViewPort } from '@xmly/rn-components'
import { ListFooterInViewPortGroupName, TAB_HEADER_MARGIN_BOTTOM } from '../../constants'
import CommonView from '../../components/CommonView'
import default_none_wifi from '../../appImages/default_none_wifi'
import default_none_tower from '../../appImages/default_none_tower'
import { getContainerHeight, getContainerWidth } from '../../utils/containerSize'

type Props = AlbumListPageNavigationProp

const ScrollAnalyticWapperId = 'AlbumListPageWapper'

const AlbumListPage = ({ route }: Props) => {
  const theme = useContext(ThemeContext)
  const pageNo = useRef(1)
  const [contentList, setContentList] = useState<AlbumT[]>([])
  const [fetchStatus, setFetchStatus] = useState<FetchStatus>(FetchStatus.UNSET)
  const [hasMore, setHasMore] = useState(true)
  const [containerWidth, setContainerWidth] = useState(0)
  const [containerHeight, setContainerHeight] = useState(0)

  useEffect(() => {
    fetchData()
    
    // 获取容器尺寸
    const fetchContainerSizes = async () => {
      const width = await getContainerWidth()
      const height = await getContainerHeight()
      setContainerWidth(width)
      setContainerHeight(height)
    }
    fetchContainerSizes()
  }, [])

  const listFooterInViewChecker = useRef(
    InViewPort.getCheckBatcher(ListFooterInViewPortGroupName),
  ).current

  useEffect(() => {
    return () => {
      listFooterInViewChecker.dispose({ abort: true })
    }
  }, [])

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    listFooterInViewChecker.schedule()
    ScrollEventSender.send(ScrollAnalyticWapperId, 'scroll')
    event.persist()
  }

  const fetchData = async () => {
    try {
      const res = await requestAlbumList({
        cardId: route.params?.cardId,
        cardSegmentId: route.params?.cardSegmentId,
        pageNo: pageNo.current,
      })

      const resParsed: CardContentData = JSON.parse(res)
      if (
        resParsed.content_type === CardContentType.Album &&
        resParsed.album_items_result?.items
      ) {
        setContentList([...contentList, ...resParsed.album_items_result?.items])
        setHasMore(
          resParsed.album_items_result.page_no <
            resParsed.album_items_result.pages,
        )
        setFetchStatus(FetchStatus.finished)
        pageNo.current += 1
      }
    } catch (error) {
      console.log(error)
      setFetchStatus(FetchStatus.error)
    }
  }

  const onLoadMore = async () => {
    if (hasMore) {
      await fetchData()
    }
  }

  const handleRetry = () => {
    pageNo.current = 1
    fetchData()
  }

  const renderItem = ({ item }: { item: any }) => {
    return <AlbumItem album={item} />
  }

  const renderListFooter = () => {
    if (contentList && contentList.length > 1) {
      return <ListFooter onShow={onLoadMore} hasMore={hasMore} />
    }
    return null
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg_color }]}>
      <Header title={route.params?.title} />
      <ScrollAnalyticWapper
        id={`${ScrollAnalyticWapperId}`}
        viewStyle={{ flex: 1 }}>
        {fetchStatus === FetchStatus.loading && (
          <View style={styles.content}>
            <Text style={{ textAlign: 'center', textAlignVertical: 'center' }}>
              加载中...
            </Text>
          </View>
        )}
        {fetchStatus === FetchStatus.error && (
          <View style={styles.content}>
            <CommonView
              label='噢，你的网络出国旅游了'
              renderImage={() => {
                return (
                  <Image
                    style={{
                      width: xmCarUIEle(240),
                      height: xmCarUIEle(240),
                    }}
                    source={default_none_wifi}
                  />
                )
              }}
              handlePress={handleRetry}
            />
          </View>
        )}
        {fetchStatus === FetchStatus.finished && contentList.length === 0 && (
          <View style={styles.content}>
            <CommonView
              label='这里什么都没有，要不咱们看看别的'
              renderImage={() => {
                return (
                  <Image
                    style={{
                      width: xmCarUIEle(240),
                      height: xmCarUIEle(240),
                    }}
                    source={default_none_tower}
                  />
                )
              }}
            />
          </View>
        )}
        {fetchStatus === FetchStatus.finished && contentList.length > 0 && (
          <FlashList
            data={contentList}
            numColumns={2}
            horizontal={false}
            bounces={false}
            keyExtractor={(_, index) => `${index}_${_.id}`}
            renderItem={renderItem}
            estimatedItemSize={xmCarUIEle(240)}
            getItemType={(_) => 'Album'}
            contentContainerStyle={{ 
              paddingHorizontal: xmCarUIEle(30),
              minHeight: 100,
            }}
            onScroll={handleScroll}
            ListFooterComponent={renderListFooter}
            estimatedListSize={{
              width: containerWidth || 300,
              height: (containerHeight - TAB_HEADER_MARGIN_BOTTOM) || 500,
            }}
          />
        )}
      </ScrollAnalyticWapper>
    </View>
  )
}

export default AlbumListPage

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
