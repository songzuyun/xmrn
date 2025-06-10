import React, {memo, useContext, useEffect, useRef, useState} from 'react'
import {View, StyleSheet, FlatList, Image, NativeModules} from 'react-native'
import {
    xmCarUIEle,
    xmCarUIFont,
    xmCarUIHSpace,
    xmCarUIVSpace,
} from '../../utils/bigScreen'
import {ThemeContext} from '../../context/themeContext'
import GlobalText from '../../components/GlobalText'
import no_subscribe from '../../appImages/no_subscribe'
import CommonView from "../../components/CommonView"
import {requestPlayHistory} from "../../services/requestHistoryList"
import {PlayHistoryInfo} from "../../types/HistoryInfo"
import TrackItem from "./TrackItem"
import ListFooter from "../CategoryListPage/ListFooter"
import {FetchStatus} from "../../types/fetchStatus"
import Header from "../../components/Header";
import {RouteProp, useNavigation, useRoute} from "@react-navigation/native";
import {HistoryItemData} from "../../types/tabContent";
import default_none_content from "../../appImages/default_none_content";
import {PageType} from "../../types/pageType";
import {RootNavigationProps} from "../../routes/type";
import StatusBarView from '../../components/StatusBarView';
import NativePage from '../../specs/NativePage'

interface RouteParams {
    title: string
}

type PlayHistoryPageRouteProp = RouteProp<{ PlayHistoryPage: RouteParams }, 'PlayHistoryPage'>

const PlayHistoryPage = () => {
    const theme = useContext(ThemeContext)
    const navigation = useNavigation<RootNavigationProps>()
    const route = useRoute<PlayHistoryPageRouteProp>()
    const {title} = route.params
    const [historyList, setHistoryList] = useState<HistoryItemData[]>([])
    const [fetchStatus, setFetchStatus] = useState<FetchStatus>(FetchStatus.UNSET)
    const [hasMore, setHasMore] = useState(true)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const pageNo = useRef(1)

    useEffect(() => {
        NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        pageNo.current = 1
        setHistoryList([])
        setHasMore(true)
        setFetchStatus(FetchStatus.loading)
        fetchHistoryData()
        const unsubscribeFocus = navigation.addListener('focus', () => {
            // 页面获得焦点时重新设置全屏
            NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        });
        return () => {
            console.log('🎵🎵🎵 移除事件监听器');
            unsubscribeFocus()
        };
    }, [])

    const fetchHistoryData = async () => {
        try {
            const currentPageNo = pageNo.current
            const response = await requestPlayHistory(currentPageNo)
            const resParsed: PlayHistoryInfo = JSON.parse(response)

            if (resParsed.items) {
                if (currentPageNo === 1) {
                    setHistoryList(resParsed.items)
                } else {
                    setHistoryList(prev => [...prev, ...resParsed.items])
                }

                const hasMoreData = resParsed.items.length > 0 && currentPageNo < resParsed.pages
                if (hasMoreData) {
                    setHasMore(true)
                    pageNo.current = currentPageNo + 1
                } else {
                    setHasMore(false)
                }
                setFetchStatus(FetchStatus.finished)
            }
        } catch (error) {
            console.error('获取历史播放数据失败', error)
            setFetchStatus(FetchStatus.error)
        }
    }

    const onEndReached = async () => {
        if (!hasMore || isLoadingMore) return
        setIsLoadingMore(true)
        try {
            await fetchHistoryData()
        } catch (error) {
            console.error('加载更多失败:', error)
            pageNo.current = Math.max(1, pageNo.current - 1)
        } finally {
            setIsLoadingMore(false)
        }
    }

    const handleRetry = () => {
        setFetchStatus(FetchStatus.loading)
        fetchHistoryData()
    }

    const renderHistoryItem = ({item}: { item: HistoryItemData }) => {
        if (item.album) {
            return (
                <TrackItem
                    key={item.track.id}
                    track={item.track}
                    played_secs={item.played_secs}
                    activeOpacity={1}/>
            )
        }
        return null
    }

    return (
        <View style={[styles.container, {backgroundColor: theme.bg_color}]}>
            <StatusBarView />
            <Header title={title || '历史播放'}/>
            {fetchStatus === FetchStatus.loading && (
                <View style={styles.loadWrapper}>
                    <GlobalText style={[styles.loadMore, {color: theme.album_page_sub_title_color}]}>
                        加载中...
                    </GlobalText>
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
                                source={no_subscribe}
                            />
                        )}
                        handlePress={handleRetry}
                    />
                </View>
            )}
            {fetchStatus === FetchStatus.finished && historyList.length === 0 && (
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
            {fetchStatus === FetchStatus.finished && historyList.length > 0 && (
                <View style={styles.content}>
                    <FlatList
                        showsVerticalScrollIndicator={false}
                        data={historyList}
                        renderItem={renderHistoryItem}
                        keyExtractor={(item) => item.album?.id?.toString() || Math.random().toString()}
                        onEndReached={onEndReached}
                        onEndReachedThreshold={0.1}
                        ListFooterComponent={() => <ListFooter onShow={onEndReached} hasMore={hasMore}/>}
                    />
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    listContainer: {
        paddingHorizontal: xmCarUIHSpace(32)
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
    loadWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: xmCarUIVSpace(40),
    },
    loadMore: {
        fontSize: xmCarUIFont(26),
    },
})

export default memo(PlayHistoryPage)
