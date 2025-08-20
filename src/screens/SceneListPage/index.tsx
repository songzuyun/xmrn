import {
    View,
    StyleSheet,
    Text,
    SafeAreaView,
    Image, NativeModules,
} from 'react-native'
import Header from '../../components/Header'
import React, { useState, useEffect, useRef, useContext } from 'react'
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native'
import { xmCarUIEle, xmCarUIFont, xmCarUIVSpace } from '../../utils/bigScreen'
import { FetchStatus } from '../../types/fetchStatus'
import { useContainerSize } from '../../context/ContainerSizeContext'
import { ScrollAnalyticWapper } from '@xmly/react-native-page-analytics'
import CommonView from '../../components/CommonView'
import default_none_wifi from '../../appImages/default_none_wifi'
import default_none_content from '../../appImages/default_none_content'
import { FlashList } from '@shopify/flash-list'
import { getItemsPerRow, ListType } from '../../utils/layoutUtils'
import requestScene from "../../services/requestScene";
import { SceneBodyItem, SceneCardList, SceneCardT, Scene, AlbumT } from "../../types/tabContent";
import TrackItem from "./TrackItem";
import AlbumItem from "./AlbumItem";
import ListFooter from "../../components/ListFooter";
import { ThemeContext } from "../../context/themeContext";
import { PageType } from "../../types/pageType";
import StatusBarView from '../../components/StatusBarView';
import NativePage from '../../specs/NativePage'
import DefaultLoading from '../../components/DefaultLoading'
import { getListenList, getContentPoolList } from "../../services/api";
import { LIST_LENGTH } from "../../constants";

interface RouteParams {
    sceneId: string
    sceneName: string
    sceneNamespace?: string
    isContentPool?: boolean
}

type SceneListRouteProp = RouteProp<{ SceneList: RouteParams }, 'SceneList'>

const SceneListPage = () => {
    const route = useRoute<SceneListRouteProp>()
    const { sceneId, sceneName, sceneNamespace, isContentPool } = route.params
    const theme = useContext(ThemeContext)
    const navigation = useNavigation()
    const [itemsPerRow, setItemsPerRow] = useState(2)
    const [isAlbumItems, setIsAlbumItems] = useState<boolean>(true)
    const pageNo = useRef(1)
    const contentListRef = useRef<any[]>([])
    const [contentList, setContentList] = useState<SceneCardT | null>(null)
    const [fetchStatus, setFetchStatus] = useState<FetchStatus>(FetchStatus.UNSET)
    const [hasMore, setHasMore] = useState(true)
    const { containerWidth } = useContainerSize()
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const isFetchingRef = useRef(false)

    useEffect(() => {
        if (containerWidth) {
            const count = isAlbumItems ? getItemsPerRow(containerWidth, ListType.Album_Card) : 1
            setItemsPerRow(count)
        }
    }, [containerWidth, isAlbumItems])

    useEffect(() => {
        NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        pageNo.current = 1
        setContentList(null)
        setHasMore(true)
        setFetchStatus(FetchStatus.loading)
        initLoadPages()

        const unsubscribeFocus = navigation.addListener('focus', () => {
            // 页面获得焦点时重新设置全屏
            NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        });
        return () => {
            console.log('🎵🎵🎵 移除事件监听器');
            unsubscribeFocus()
        };
    }, [])

    const initLoadPages = async () => {
        let loadCount = 0
        let localHasMore = true
        while (loadCount < 4 && localHasMore) {
            localHasMore = await fetchSceneList()
            loadCount++
        }
    }

    const fetchSceneList = async () => {
        if (isFetchingRef.current) return false // 防止并发
        isFetchingRef.current = true
        try {
            const currentPageNo = pageNo.current
            // const response = await requestScene(sceneId, sceneNamespace, currentPageNo)
            // const resParsed1: SceneCardList = JSON.parse(response)
            // console.log('-----resParsed', resParsed1);

            const func = isContentPool ? getContentPoolList : getListenList
            const res = await func({ page: currentPageNo, limit: LIST_LENGTH, ids: sceneId })
            const data = res.data[sceneId]
            console.log('-----res', res);
            const resParsed = {
                "id": Number(sceneId),
                "name": data.title,
                "namespace": "Homepage",
                "scene": {
                    "id": Number(sceneId),
                    "data": {
                        "body": isContentPool ? data['list'] : data['listens'],
                        "has_more": true
                    }
                } as Scene
            } as SceneCardT

            if (resParsed.scene?.data) {
                if (currentPageNo === 1) {
                    contentListRef.current = resParsed.scene?.data?.body || []
                    setContentList(resParsed)
                    const isAlbumType = data.biz_type === 'album'
                    setIsAlbumItems(isAlbumType)
                } else {
                    contentListRef.current = contentListRef.current.concat(resParsed.scene?.data?.body) || []
                    setContentList(prev => {
                        if (!prev?.scene?.data) return resParsed
                        return {
                            ...prev,
                            scene: {
                                ...prev.scene,
                                data: {
                                    ...prev.scene.data,
                                    body: [...prev.scene.data.body, ...(resParsed.scene?.data?.body || [])],
                                    has_more: resParsed.scene.data?.has_more || false,
                                },
                            },
                        }
                    })
                }
                // const hasMoreData = resParsed?.scene?.data && resParsed.scene.data.body.length > 0 && resParsed.scene.data.has_more
                const hasMoreData = resParsed?.scene?.data && resParsed.scene.data.body.length === LIST_LENGTH && contentListRef.current.length < data.count
                console.log('----hasMoreData', hasMoreData);
                if (hasMoreData) {
                    setHasMore(true)
                    pageNo.current = currentPageNo + 1
                } else {
                    setHasMore(false)
                }
                setFetchStatus(FetchStatus.finished)
                return hasMoreData
            }
            return false
        } catch (error) {
            console.error('获取场景列表失败:', error)
            setFetchStatus(FetchStatus.error)
            return false
        } finally {
            isFetchingRef.current = false
        }
    }

    const renderSceneContent = () => {
        return (
            <ScrollAnalyticWapper viewStyle={{ flex: 1 }}>
                <DefaultLoading fetchStatus={fetchStatus} handleRetry={handleRetry} size={contentList?.scene?.data?.body.length || 0}>
                    {renderItemList()}
                </DefaultLoading>
            </ScrollAnalyticWapper>
        )
    }

    const renderItemList = () => {
        const items = contentList?.scene?.data?.body || [];
        return <View style={styles.content}>
            <FlashList
                showsVerticalScrollIndicator={false}
                data={items}
                renderItem={isAlbumItems ? renderAlbumItems : renderTrackItems}
                estimatedItemSize={200}
                numColumns={itemsPerRow}
                onEndReached={onEndReached}
                onEndReachedThreshold={0.1}
                ListFooterComponent={renderListFooter}
            />
        </View>
    }

    const renderAlbumItems = ({ item, index }: { item: SceneBodyItem, index: number }) => {
        return <AlbumItem album={item} />
    }

    const renderTrackItems = ({ item, index }: { item: SceneBodyItem, index: number }) => {
        return <TrackItem track={item} />
    }

    const onEndReached = async () => {
        if (!hasMore || isLoadingMore || isFetchingRef.current) return
        setIsLoadingMore(true)
        try {
            await fetchSceneList()
        } catch (error) {
            console.error('加载更多失败:', error)
            pageNo.current = Math.max(1, pageNo.current - 1)
        } finally {
            setIsLoadingMore(false)
        }
    }

    const handleRetry = () => {
        setFetchStatus(FetchStatus.loading)
        fetchSceneList()
    }

    const renderListFooter = () => {
        console.log('renderListFooter:hasMore', hasMore)
        return <ListFooter onShow={onEndReached} hasMore={hasMore} />
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg_color }]}>
            <StatusBarView />
            <Header title={sceneName || '场景列表'} />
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
        paddingStart: xmCarUIEle(50),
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

export default SceneListPage
