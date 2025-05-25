import React, {useRef, useEffect, useMemo} from 'react'
import {
    View,
    StyleSheet,
    VirtualizedList,
} from 'react-native'
import {xmCarUIEle} from '../../../utils/bigScreen'
import {TrackItem} from '../../../context/AlbumListContext'
import TrackListItem from "../TrackListItem";

interface TrackListProps {
    data: TrackItem[] | null
    isCurrentPlaying: boolean
    isLandscape: boolean
    playingTrackId: string | undefined
    onItemPress?: (item: TrackItem) => void
    targetPosition?: number | null
}

const TrackList: React.FC<TrackListProps> = ({
    data,
    isCurrentPlaying,
    isLandscape,
    playingTrackId,
    onItemPress,
    targetPosition,
}) => {
    const listRef = useRef<VirtualizedList<TrackItem>>(null)

    // 追踪数据变化
    useEffect(() => {
        if (data && data.length > 0) {
            console.log('🎵🎵🎵 TrackList 数据长度:', data?.length, data[0].playIndex)
        }
    }, [data?.length])

    useEffect(() => {

        if (targetPosition !== null && targetPosition !== undefined && targetPosition >= 0 && data && data.length > 0) {
            console.log('🎵🎵🎵 准备滚动到位置:', targetPosition, '数据长度:', data.length)
            // 确保目标位置在有效范围内
            const validPosition = Math.min(Math.max(0, targetPosition), data.length - 1)
            console.log('🎵🎵🎵 有效位置:', validPosition)

            // 添加一个小延迟，确保列表已经渲染
            setTimeout(() => {
                try {
                    listRef.current?.scrollToIndex({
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
                listRef.current?.scrollToIndex({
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

    const renderItem = ({item, index}: { item: TrackItem, index: number }) => (
        <TrackListItem
            item={item}
            index={index}
            isLandscape={isLandscape}
            isCurrentPlaying={isCurrentPlaying && getTrackId(item.mediaId) === playingTrackId}
            onPress={() => onItemPress?.(item)}
        />
    )

    if (!data) {
        return null
    }

    return (
        <View style={[styles.container]}>
            <VirtualizedList
                ref={listRef}
                data={data}
                renderItem={renderItem}
                keyExtractor={(item) => item.mediaId}
                showsVerticalScrollIndicator={false}
                getItemLayout={getItemLayout}
                onScrollToIndexFailed={handleScrollToIndexFailed}
                getItemCount={(data) => data.length}
                getItem={(data, index) => data[index]}
                initialNumToRender={10}
                maxToRenderPerBatch={10}
                windowSize={5}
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
})

export default TrackList
