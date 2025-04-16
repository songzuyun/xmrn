import {
    View,
    StyleSheet,
    Text,
    SafeAreaView,
    Image,
} from 'react-native'
import Header from '../../components/Header'
import React, {useState, useEffect, useRef} from 'react'
import {useRoute, RouteProp} from '@react-navigation/native'
import {xmCarUIEle} from '../../utils/bigScreen'
import {FetchStatus} from '../../types/fetchStatus'
import {useContainerSize} from '../../context/ContainerSizeContext'
import {ScrollAnalyticWapper} from '@xmly/react-native-page-analytics'
import CommonView from '../../components/CommonView'
import default_none_wifi from '../../appImages/default_none_wifi'
import default_none_content from '../../appImages/default_none_content'
import {FlashList} from '@shopify/flash-list'
import {getItemsPerRow, ListType} from '../../utils/layoutUtils'
import {requestSceneList} from "../../services/requestScene";
import {SceneBodyItem, SceneCardList, SceneCardT} from "../../types/tabContent";
import TrackItem from "./TrackItem";
import AlbumItem from "./AlbumItem";
import ListFooter from "../CategoryListPage/ListFooter";

interface RouteParams {
    sceneId: string
    sceneName: string
    sceneNamespace: string
}

type SceneListRouteProp = RouteProp<{ SceneList: RouteParams }, 'SceneList'>

const SceneListPage = () => {
    const route = useRoute<SceneListRouteProp>()
    const {sceneId, sceneName, sceneNamespace} = route.params
    const [itemsPerRow, setItemsPerRow] = useState(2)
    const pageNo = useRef(1)
    const [contentList, setContentList] = useState<SceneCardT | null>(null)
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
        pageNo.current = 1
        setContentList(null)
        setHasMore(true)
        setFetchStatus(FetchStatus.loading)
        fetchSceneList()
    }, [])

    const fetchSceneList = async () => {
        try {
            const currentPageNo = pageNo.current
            const response = await requestSceneList(sceneId, sceneNamespace, currentPageNo)
            const resParsed: SceneCardList = JSON.parse(response)

            if (resParsed.scene?.data) {
                if (currentPageNo === 1) {
                    setContentList(resParsed)
                } else {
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
                setHasMore(resParsed.scene.data.has_more || false)
                setFetchStatus(FetchStatus.finished)
                if (resParsed.scene.data.body.length > 0) {
                    pageNo.current = currentPageNo + 1
                }
            }
        } catch (error) {
            console.error('获取场景列表失败:', error)
            setFetchStatus(FetchStatus.error)
        }
    }

    const renderSceneContent = () => {
        return (
            <ScrollAnalyticWapper viewStyle={{flex: 1}}>
                {fetchStatus === FetchStatus.loading && (
                    <View style={styles.content}>
                        <Text style={{textAlign: 'center', textAlignVertical: 'center'}}>
                            加载中...
                        </Text>
                    </View>
                )}
                {fetchStatus === FetchStatus.error && (
                    <View style={styles.content}>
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
                {fetchStatus === FetchStatus.finished && (!contentList?.scene?.data || contentList.scene.data.body.length === 0) && (
                    <View style={styles.content}>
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
                {fetchStatus === FetchStatus.finished && contentList?.scene?.data && contentList.scene.data.body.length > 0 && (
                    <View style={styles.content}>
                        <FlashList
                            data={contentList.scene.data.body}
                            renderItem={renderItem}
                            estimatedItemSize={200}
                            numColumns={itemsPerRow}
                            onEndReached={onEndReached}
                            onEndReachedThreshold={0.5}
                            ListFooterComponent={renderListFooter}
                        />
                    </View>
                )}
            </ScrollAnalyticWapper>
        )
    }

    const renderItem = ({item}: { item: SceneBodyItem }) => {
        if (item.biz_type === 'Track' && item.track) {
            return (<TrackItem track={item.track}/>)
        } else if (item.biz_type === 'Album' && item.album) {
            return <AlbumItem album={item.album}/>
        } else return null
    }

    const onEndReached = async () => {
        if (!hasMore || isLoadingMore) return
        setIsLoadingMore(true)
        pageNo.current += 1
        await fetchSceneList()
        setIsLoadingMore(false)
    }

    const handleRetry = () => {
        setFetchStatus(FetchStatus.loading)
        fetchSceneList()
    }

    const renderListFooter = () => {
        if (contentList && contentList?.scene?.data && contentList.scene.data.body.length > 1) {
            return <ListFooter onShow={onEndReached} hasMore={hasMore}/>
        }
        return null
    }

    return (
        <SafeAreaView style={styles.container}>
            <Header title={sceneName || '场景列表'}/>
            {renderSceneContent()}
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    content: {
        flex: 1,
        paddingHorizontal: xmCarUIEle(56),
    },
})

export default SceneListPage
