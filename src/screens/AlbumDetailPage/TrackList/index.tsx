import React, {useState, useCallback, useRef, useEffect} from 'react'
import {
    View,
    StyleSheet,
    FlatList,
    Text,
    RefreshControl,
    ActivityIndicator,
    TouchableOpacity,
} from 'react-native'
import {xmCarUIEle} from '../../../utils/bigScreen'
import {TrackItem} from '../../../context/AlbumListContext'
import TrackListItem from "../TrackListItem";

interface TrackListProps {
    data: TrackItem[] | null
    isCurrentPlaying: boolean
    isLandscape: boolean
    playingTrackId: string | undefined
    onRefresh?: () => Promise<void>
    onLoadMore?: () => Promise<void>
    onItemPress?: (item: TrackItem) => void
    targetPosition?: number | null
}

const TrackList: React.FC<TrackListProps> = ({
    data,
    isCurrentPlaying,
    isLandscape,
    playingTrackId,
    onRefresh,
    onLoadMore,
    onItemPress,
    targetPosition,
}) => {
    const [refreshing, setRefreshing] = useState(false)
    const [loading, setLoading] = useState(false)
    const loadingRef = useRef(false)
    const flatListRef = useRef<FlatList>(null)

    console.log('🎵🎵🎵 TrackList 数据长度:', data?.length)

    useEffect(() => {
        if (targetPosition !== null && targetPosition !== undefined && targetPosition >= 0 && data && data.length > 0) {
            console.log('🎵🎵🎵 准备滚动到位置:', targetPosition, '数据长度:', data.length)
            // 确保目标位置在有效范围内
            const validPosition = Math.min(Math.max(0, targetPosition), data.length - 1)
            console.log('🎵🎵🎵 有效位置:', validPosition)

            // 添加一个小延迟，确保列表已经渲染
            setTimeout(() => {
                try {
                    flatListRef.current?.scrollToIndex({
                        index: validPosition,
                        animated: true,
                        viewPosition: 0.5
                    })
                    console.log('🎵🎵🎵 滚动命令已发送')
                } catch (error) {
                    console.error('🎵🎵🎵 滚动失败:', error)
                }
            }, 100)
        }
    }, [targetPosition, data])

    // 修改 getItemLayout 函数，确保返回正确的高度
    const getItemLayout = (data: any, index: number) => {
        const height = xmCarUIEle(132)
        return {
            length: height,
            offset: height * index,
            index,
        }
    }

    // 修改 onScrollToIndexFailed 处理函数
    const handleScrollToIndexFailed = (info: {
        index: number;
        highestMeasuredFrameIndex: number;
        averageItemLength: number;
    }) => {
        console.log('🎵🎵🎵 滚动失败，重试中:', info)
        const wait = new Promise(resolve => setTimeout(resolve, 500))
        wait.then(() => {
            try {
                flatListRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                    viewPosition: 0.5
                })
                console.log('🎵🎵🎵 重试滚动命令已发送')
            } catch (error) {
                console.error('🎵🎵🎵 重试滚动失败:', error)
            }
        })
    }

    const getTrackId = (mediaId: string | undefined): string | null => {
        if (!mediaId) return null;
        // 尝试匹配两种可能的格式：/track?track_id=... 或 /track?album_id=...&track_id=...
        const match = mediaId.match(/track_id=(\d+)/);
        return match ? match[1] : null;
    };

    // 下拉刷新
    const handleRefresh = useCallback(async () => {
        if (!onRefresh) return
        setRefreshing(true)
        try {
            await onRefresh()
        } finally {
            setRefreshing(false)
        }
    }, [onRefresh])

    // 上拉加载更多
    const handleLoadMore = useCallback(async () => {
        if (!onLoadMore || loadingRef.current) return
        loadingRef.current = true
        setLoading(true)
        try {
            await onLoadMore()
        } finally {
            setLoading(false)
            loadingRef.current = false
        }
    }, [onLoadMore])

    const renderItem = ({item, index}: { item: TrackItem, index: number }) => (
        <TrackListItem
            item={item}
            index={index}
            isLandscape={isLandscape}
            isCurrentPlaying={isCurrentPlaying && getTrackId(item.mediaId) === playingTrackId}
            onPress={() => onItemPress?.(item)}
        />
    )

    const renderFooter = () => {
        if (!loading) return null
        return (
            <View style={styles.footer}>
                <ActivityIndicator size='small' color='#999999'/>
            </View>
        )
    }

    if (!data) {
        return null
    }

    return (
        <View style={[styles.container]}>
            <FlatList
                ref={flatListRef}
                data={data}
                renderItem={renderItem}
                keyExtractor={(item) => item.mediaId}
                showsVerticalScrollIndicator={false}
                getItemLayout={getItemLayout}
                onScrollToIndexFailed={handleScrollToIndexFailed}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={['#FF4444']}
                        tintColor='#FF4444'
                    />
                }
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    itemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: xmCarUIEle(32),
        paddingVertical: xmCarUIEle(16),
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: xmCarUIEle(16),
    },
    footerText: {
        fontSize: xmCarUIEle(24),
        color: '#999999',
        marginLeft: xmCarUIEle(8),
    },
})

export default TrackList
