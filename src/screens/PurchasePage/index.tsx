import React, { memo, useContext, useEffect, useRef, useState } from 'react'
import {
  View,
  StyleSheet,
  Image,
  SafeAreaView,
  ActivityIndicator, NativeModules
} from 'react-native'
import {
  xmCarUIEle,
  xmCarUIFont,
  xmCarUIVSpace,
} from '../../utils/bigScreen'
import { ThemeContext } from '../../context/themeContext'
import CommonView from "../../components/CommonView"
import { requestMyPurchaseList } from "../../services/requestPurchaseList"
import { SubscribeInfo } from "../../types/SubscribeInfo"
import AlbumItem from "./AlbumItem"
import ListFooter from "../CategoryListPage/ListFooter"
import { FetchStatus } from "../../types/fetchStatus"
import Header from "../../components/Header"
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native"
import { PurchaseItemData } from "../../types/tabContent"
import { getItemsPerRow, ListType } from "../../utils/layoutUtils"
import { useContainerSize } from "../../context/ContainerSizeContext"
import { ScrollAnalyticWapper } from "@xmly/react-native-page-analytics"
import default_none_wifi from "../../appImages/default_none_wifi"
import default_none_content from "../../appImages/default_none_content"
import { FlashList } from "@shopify/flash-list"
import { RootNavigationProps } from '../../routes/type'
import { PageType } from "../../types/pageType";
import StatusBarView from '../../components/StatusBarView';
import NativePage from '../../specs/NativePage'

interface RouteParams {
  title: string
}

type PurchasePageRouteProp = RouteProp<{
  PurchasePage: RouteParams
}, 'PurchasePage'>

const PurchasePage = () => {
  const theme = useContext(ThemeContext)
  const route = useRoute<PurchasePageRouteProp>()
  const { title } = route.params
  const [itemsPerRow, setItemsPerRow] = useState(2)
  const [purchaseList, setPurchaseList] = useState<PurchaseItemData[]>([])
  const [fetchStatus, setFetchStatus] = useState<FetchStatus>(FetchStatus.UNSET)
  const [hasMore, setHasMore] = useState(true)
  const { containerWidth } = useContainerSize()
  const pageNo = useRef(1)
  const navigation = useNavigation<RootNavigationProps>()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (containerWidth) {
      const count = getItemsPerRow(containerWidth, ListType.Album_Card)
      setItemsPerRow(count)
    }
  }, [containerWidth])

  useEffect(() => {
    NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
    pageNo.current = 1
    setHasMore(true)
    setFetchStatus(FetchStatus.loading)
    fetchPurchaseList()
    const unsubscribeFocus = navigation.addListener('focus', () => {
      // 页面获得焦点时重新设置全屏
      NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
    });
    return () => {
      console.log('🎵🎵🎵 移除事件监听器');
      unsubscribeFocus()
    };
  }, [])

  const handleRetry = () => {
    setFetchStatus(FetchStatus.loading)
    fetchPurchaseList()
  }

  const fetchPurchaseList = async (pageNo: number = 1) => {
    try {
      setLoading(true)
      const currentPageNo = pageNo
      const response = await requestMyPurchaseList(currentPageNo)
      const resParsed: SubscribeInfo = JSON.parse(response)

      if (resParsed.items) {
        if (currentPageNo === 1) {
          setPurchaseList(resParsed.items)
        } else {
          setPurchaseList(prev => [...prev, ...resParsed.items])
        }

        const hasMoreData = resParsed.items.length > 0 && currentPageNo < resParsed.pages
        if (hasMoreData) {
          setHasMore(true)
        } else {
          setHasMore(false)
        }
        setFetchStatus(FetchStatus.finished)
      }
    } catch (error) {
      console.error('获取订阅数据失败', error)
      setFetchStatus(FetchStatus.error)
    } finally {
      setLoading(false)
    }
  }

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      const nextPage = pageNo.current + 1
      pageNo.current = nextPage
      fetchPurchaseList(nextPage)
    }
  }

  const renderPurchaseItem = ({ item }: { item: PurchaseItemData }) => {
    return (
      <AlbumItem
        key={item.id}
        album={item}
      />
    )
  }

  const renderSubscribeContent = () => {
    return (
      <ScrollAnalyticWapper viewStyle={{ flex: 1 }}>
        {fetchStatus === FetchStatus.loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FF4F4F" />
          </View>
        )}
        {fetchStatus === FetchStatus.error && (
          <View style={styles.errorStatus}>
            <CommonView
              label='噢，你的网络出国旅游了'
              renderImage={() => (
                <Image
                  style={{
                    width: xmCarUIEle(360),
                    height: xmCarUIEle(360),
                  }}
                  source={default_none_wifi}
                />
              )}
              handlePress={handleRetry}
            />
          </View>
        )}
        {fetchStatus === FetchStatus.finished && purchaseList.length === 0 && (
          <View style={styles.errorStatus}>
            <CommonView
              label='这里什么都没有，要不咱们看看别的'
              renderImage={() => (
                <Image
                  style={{
                    width: xmCarUIEle(360),
                    height: xmCarUIEle(360),
                  }}
                  source={default_none_content}
                />
              )}
            />
          </View>
        )}
        {fetchStatus === FetchStatus.finished && purchaseList.length > 0 && (
          renderItemList()
        )}
      </ScrollAnalyticWapper>
    )
  }

  const renderItemList = () => {
    return (
      <View style={styles.content}>
        <FlashList
          data={purchaseList}
          renderItem={renderPurchaseItem}
          estimatedItemSize={200}
          numColumns={itemsPerRow}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.1}
          ListFooterComponent={renderListFooter}
        />
      </View>
    )
  }

  const renderListFooter = () => {
    console.log('renderListFooter:hasMore', hasMore)
    return <ListFooter onShow={handleLoadMore} hasMore={hasMore} />
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.select_tab_bg_color }]}>
      <StatusBarView />
      <Header title={title} />
      {renderSubscribeContent()}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: xmCarUIEle(56),
  },
  errorStatus: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMore: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: xmCarUIFont(26),
  },
  loadWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: xmCarUIVSpace(40),
  },
  tabsWrapper: {
    height: xmCarUIEle(90),
    alignSelf: 'flex-start',
    justifyContent: 'center',
    marginHorizontal: xmCarUIEle(56),
    marginBottom: xmCarUIEle(16),
    padding: xmCarUIEle(8),
    borderRadius: xmCarUIEle(6),
  },
  scrollView: {
    flexGrow: 0,
  },
  tabsContainer: {
    flexDirection: 'row',
    flexGrow: 0,
    alignItems: 'center',
  },
  tab: {
    height: xmCarUIEle(73),
    paddingHorizontal: xmCarUIEle(40),
    paddingVertical: xmCarUIEle(16),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: xmCarUIEle(4),
  },
  activeTab: {
    backgroundColor: '#fff',
  },
  tabText: {
    fontSize: xmCarUIEle(28),
    fontWeight: 'normal',
    color: '#666666',
  },
  activeTabText: {
    color: '#333333',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: xmCarUIEle(40),
  },
})

export default memo(PurchasePage)
