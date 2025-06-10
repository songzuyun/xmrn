import {
    View,
    StyleSheet,
    Text,
    SafeAreaView,
    Image, NativeModules,
} from 'react-native'
import Header from '../../components/Header'
import React, {useState, useEffect, useRef, useContext} from 'react'
import {useRoute, RouteProp, useNavigation} from '@react-navigation/native'
import {xmCarUIEle, xmCarUIFont, xmCarUIVSpace} from '../../utils/bigScreen'
import {FetchStatus} from '../../types/fetchStatus'
import {useContainerSize} from '../../context/ContainerSizeContext'
import {ScrollAnalyticWapper} from '@xmly/react-native-page-analytics'
import CommonView from '../../components/CommonView'
import default_none_wifi from '../../appImages/default_none_wifi'
import default_none_content from '../../appImages/default_none_content'
import {FlashList} from '@shopify/flash-list'
import {getItemsPerRow, ListType} from '../../utils/layoutUtils'
import {AlbumT, AnnouncerAlbumItemList} from "../../types/tabContent";
import AlbumItem from "./AlbumItem";
import ListFooter from "../CategoryListPage/ListFooter";
import {ThemeContext} from "../../context/themeContext";
import requestAnnouncersAlbum from "../../services/requestAnnouncerAlbum";
import {PageType} from "../../types/pageType";
import {RootNavigationProps} from "../../routes/type";
import StatusBarView from '../../components/StatusBarView';
import NativePage from '../../specs/NativePage'

interface RouteParams {
    announcerId: string
    title: string | undefined | null
}

type AnnouncerAlbumRouteProp = RouteProp<{ AnnouncerAlbum: RouteParams }, 'AnnouncerAlbum'>

const AnnouncerAlbumPage = () => {
    const route = useRoute<AnnouncerAlbumRouteProp>()
    const {announcerId, title} = route.params
    const theme = useContext(ThemeContext)
    const navigation = useNavigation<RootNavigationProps>()
    const [itemsPerRow, setItemsPerRow] = useState(2)
    const pageNo = useRef(1)
    const [contentList, setContentList] = useState<AlbumT[] | null>(null)
    const [fetchStatus, setFetchStatus] = useState<FetchStatus>(FetchStatus.UNSET)
    const [hasMore, setHasMore] = useState(true)
    const {containerWidth} = useContainerSize()
    const [isLoadingMore, setIsLoadingMore] = useState(false)

    useEffect(() => {
        if (containerWidth) {
            const count = getItemsPerRow(containerWidth, ListType.Album_Card)
            setItemsPerRow(count)
        }
    }, [containerWidth])

    useEffect(() => {
        NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        pageNo.current = 1
        setContentList(null)
        setHasMore(true)
        setFetchStatus(FetchStatus.loading)
        fetchAnnouncerAlbum()
        const unsubscribeFocus = navigation.addListener('focus', () => {
            // 页面获得焦点时重新设置全屏
            NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        });
        return () => {
            console.log('🎵🎵🎵 移除事件监听器');
            unsubscribeFocus()
        };
    }, [])

    const fetchAnnouncerAlbum = async () => {
        try {
            const currentPageNo = pageNo.current
            const response = await requestAnnouncersAlbum(announcerId, currentPageNo)
            const resParsed: AnnouncerAlbumItemList = JSON.parse(response)
            const albumList = resParsed.items

            if (currentPageNo === 1) {
                setContentList(albumList)
            } else {
                setContentList(prev => {
                    if (!prev) return albumList
                    return [...prev, ...albumList]
                })
            }
            const hasMoreData = resParsed && resParsed.page_no < resParsed.pages
            if (hasMoreData) {
                setHasMore(true)
                pageNo.current = currentPageNo + 1
            } else {
                setHasMore(false)
            }
            setFetchStatus(FetchStatus.finished)

        } catch (error) {
            console.error('获取场景列表失败:', error)
            setFetchStatus(FetchStatus.error)
            throw error
        }
    }

    const renderSceneContent = () => {
        return (
            <ScrollAnalyticWapper viewStyle={{flex: 1}}>
                {fetchStatus === FetchStatus.loading && (
                    <View style={styles.loadWrapper}>
                        <Text style={[styles.loadMore, {color: theme.album_page_sub_title_color}]}>
                            加载中...
                        </Text>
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
                {fetchStatus === FetchStatus.finished && (contentList?.length === 0) && (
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
                {fetchStatus === FetchStatus.finished && contentList && contentList.length > 0 && (
                    renderItemList()
                )}
            </ScrollAnalyticWapper>
        )
    }

    const renderItemList = () => {
        const items = contentList || [];
        return <View style={styles.content}>
            <FlashList
                showsVerticalScrollIndicator={false}
                data={items}
                renderItem={renderAlbumItems}
                estimatedItemSize={200}
                numColumns={itemsPerRow}
                onEndReached={onEndReached}
                onEndReachedThreshold={0.1}
                ListFooterComponent={renderListFooter}
            />
        </View>
    }

    const renderAlbumItems = ({item, index}: { item: AlbumT, index: number }) => {
        return <AlbumItem album={item}/>
    }

    const onEndReached = async () => {
        if (!hasMore || isLoadingMore) return
        setIsLoadingMore(true)
        try {
            await fetchAnnouncerAlbum()
        } catch (error) {
            console.error('加载更多失败:', error)
            pageNo.current = Math.max(1, pageNo.current - 1)
        } finally {
            setIsLoadingMore(false)
        }
    }

    const handleRetry = () => {
        setFetchStatus(FetchStatus.loading)
        fetchAnnouncerAlbum()
    }

    const renderListFooter = () => {
        console.log('renderListFooter:hasMore', hasMore)
        return <ListFooter onShow={onEndReached} hasMore={hasMore}/>
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.bg_color }]}>
            <StatusBarView />
            <SafeAreaView style={{ flex: 1 }}>
                <Header title={title + "的专辑" || '主播专辑'}/>
                {renderSceneContent()}
            </SafeAreaView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    content: {
        flex: 1,
        paddingStart: xmCarUIEle(56),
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
})

export default AnnouncerAlbumPage
