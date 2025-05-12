import React, {useState, useCallback, useRef} from 'react'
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
    backgroundColor: string
    data: TrackItem[] | null
    isCurrentPlaying: boolean
    playingTrackId: string | undefined
    onRefresh?: () => Promise<void>
    onLoadMore?: () => Promise<void>
    onItemPress?: (item: TrackItem) => void
}

const TrackList: React.FC<TrackListProps> = ({
    backgroundColor,
    data,
                                                 isCurrentPlaying,
                                                 playingTrackId,
    onRefresh,
    onLoadMore,
    onItemPress,
}) => {
    const [refreshing, setRefreshing] = useState(false)
    const [loading, setLoading] = useState(false)
    const loadingRef = useRef(false)

    console.log('🎵🎵🎵 TrackList 数据长度:', data?.length)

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
        <View style={[styles.container, {backgroundColor}]}>
            <FlatList
                data={data}
                renderItem={renderItem}
                keyExtractor={(item) => item.mediaId}
                showsVerticalScrollIndicator={false}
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
    title: {
        flex: 1,
        fontSize: xmCarUIEle(28),
        color: '#333333',
    },
    duration: {
        fontSize: xmCarUIEle(24),
        color: '#999999',
        marginLeft: xmCarUIEle(16),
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
