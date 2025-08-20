import React, { useContext, useEffect, useState, useRef } from 'react'
import { View, StyleSheet, FlatList, Text, SafeAreaView, NativeModules } from 'react-native'
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native'
import { xmCarUIEle } from '../../utils/bigScreen'
import { ThemeContext } from '../../context/themeContext'
import { RootNavigationProps } from '../../routes/type'
import { requestRankDetailList } from "../../services/requestRankList";
import { RankDetailItem, RankDetailList } from "../../types/rankInfo";
import Header from "../../components/Header";
import { FlashList } from "@shopify/flash-list";
import ListFooter from "../../components/ListFooter";
import { FetchStatus } from '../../types/fetchStatus'
import RankDetail from "./RankDetail";
import { PageType } from "../../types/pageType";
import StatusBarView from '../../components/StatusBarView';
import NativePage from '../../specs/NativePage'
import { getListenList, getContentPoolList } from "../../services/api";
import { LIST_LENGTH } from "../../constants";
import { safetyToString } from "@xmly/rn-utils";

interface RouteParams {
    title: string
    rank_id: number
    isContentPool?: boolean
}

type RankAllRouteProp = RouteProp<{ RankDetailPage: RouteParams }, 'RankDetailPage'>

const RankDetailPage = () => {
    const navigation = useNavigation<RootNavigationProps>()
    const route = useRoute<RankAllRouteProp>()
    const { title, rank_id, isContentPool } = route.params
    const theme = useContext(ThemeContext)
    const [loading, setLoading] = useState(false)
    const pageNo = useRef(1)
    const rankDetailListRef = useRef<any[]>([])
    const [rankDetailList, setRankDetailList] = useState<RankDetailItem[]>([])
    const [fetchStatus, setFetchStatus] = useState<FetchStatus>(FetchStatus.UNSET)
    const [hasMore, setHasMore] = useState(true)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const isFetchingRef = useRef(false)

    useEffect(() => {
        NativePage.setPageType(PageType.PAGE_TYPE_OTHER);

        pageNo.current = 1
        setRankDetailList([])
        setHasMore(true)
        setFetchStatus(FetchStatus.loading)
        fetchRankDetailList()

        const unsubscribeFocus = navigation.addListener('focus', () => {
            // 页面获得焦点时重新设置全屏
            NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        });

        return () => {
            console.log('🎵🎵🎵 移除事件监听器');
            unsubscribeFocus()
        };

    }, [])

    const fetchRankDetailList = async () => {
        if (isFetchingRef.current) return false // 防止并发
        isFetchingRef.current = true
        try {
            setLoading(true)
            const currentPageNo = pageNo.current
            // const response = await requestRankDetailList(rank_id, currentPageNo)
            // const rankDetailList: RankDetailList = JSON.parse(response)
            // console.log('------rankDetailList', rankDetailList);
            // if (currentPageNo === 1) {
            //     setRankDetailList(rankDetailList.items)
            // } else {
            //     setRankDetailList(prevList => [...prevList, ...rankDetailList.items])
            // }

            // const hasMoreData = rankDetailList.items.length > 0 && pageNo.current < rankDetailList.pages
            // if (hasMoreData) {
            //     setHasMore(true)
            //     pageNo.current = currentPageNo + 1
            // } else {
            //     setHasMore(false)
            // }
            // setFetchStatus(FetchStatus.finished)


            const func = isContentPool ? getContentPoolList : getListenList
            const res = await func({ page: currentPageNo, limit: LIST_LENGTH, ids: safetyToString(rank_id) })
            console.log('-----res', res);
            const data = res.data[rank_id]
            const list = isContentPool ? data['list'] : data['listens']
            if (currentPageNo === 1) {
                rankDetailListRef.current = list
                setRankDetailList(list)
            } else {
                rankDetailListRef.current = rankDetailListRef.current.concat(list)
                setRankDetailList(prevList => [...prevList, ...list])
            }

            const hasMoreData = list && list.length === LIST_LENGTH && rankDetailListRef.current.length < data.count
            console.log('----hasMoreData', hasMoreData);
            if (hasMoreData) {
                setHasMore(true)
                pageNo.current = currentPageNo + 1
            } else {
                setHasMore(false)
            }
            setFetchStatus(FetchStatus.finished)
        } catch (error) {
            console.error('获取排行榜列表失败:', error)
            setFetchStatus(FetchStatus.error)
        } finally {
            setLoading(false)
            isFetchingRef.current = false
        }
    }

    const onEndReached = async () => {
        if (!hasMore || isLoadingMore || isFetchingRef.current) return
        setIsLoadingMore(true)
        try {
            await fetchRankDetailList()
        } catch (error) {
            console.error('加载更多失败:', error)
            pageNo.current = Math.max(1, pageNo.current - 1)
        } finally {
            setIsLoadingMore(false)
        }
    }

    const renderAlbumItems = ({ item, index }: { item: RankDetailItem, index: number }) => {
        return <RankDetail rank={index + 1} item={item} />
    }

    function renderSceneContent() {
        return (
            <View style={[styles.content]}>
                <FlashList
                    data={rankDetailList}
                    renderItem={renderAlbumItems}
                    estimatedItemSize={200}
                    onEndReachedThreshold={0.5}
                    onEndReached={onEndReached}
                    ListFooterComponent={renderListFooter}
                    showsVerticalScrollIndicator={false}
                />
            </View>
        )
    }

    const renderListFooter = () => {
        return <ListFooter onShow={onEndReached} hasMore={hasMore} />
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg_color }]}>
            <StatusBarView />
            <Header title={title || '榜单详情'} />
            {renderSceneContent()}
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingEnd: xmCarUIEle(56),
        paddingStart: xmCarUIEle(24),
    },
})

export default RankDetailPage
