import React from 'react'
import { View, StyleSheet, Image, Text, TouchableOpacity } from 'react-native'
import { xmCarUIEle, xmCarUIFont, xmCarUIVSpace } from '../../../utils/bigScreen'
import { ThemeContext } from '../../../context/themeContext'
import { useContext } from 'react'
import CoverImage from '../CoverImage'
import { formatPlayCount } from '../../../utils'
import { BestMatchItemType, SubscriptConfig } from '../../../types/searchTypes'
import GlobalText from '../../../components/GlobalText'
import useRNImage from '../../../hooks/useRNImage';


interface Props {
    item: BestMatchItemType
    subscript_configs?: SubscriptConfig[] | null
    onPress: () => void
    searchText: string
}

const BestMatchItem = ({ item, onPress, searchText, subscript_configs }: Props) => {
    const theme = useContext(ThemeContext)
    const { icon_play_small: playIcon,
        icon_player: playerIcon } = useRNImage()
    // 高亮显示搜索文本
    const highlightText = (text: string, highlight: string) => {
        if (!text || !highlight) {
            return <Text>{text || ''}</Text>
        }

        try {
            const parts = text.split(new RegExp(`(${highlight})`, 'gi'))
            return (
                <GlobalText>
                    {parts.map((part, i) =>
                        part.toLowerCase() === highlight.toLowerCase() ? (
                            <Text key={i} style={{ color: theme.search_suggestions_highlight_color }}>{part}</Text>
                        ) : (
                            <Text key={i}>{part}</Text>
                        )
                    )}
                </GlobalText>
            )
        } catch (error) {
            return <Text>{text}</Text>
        }
    }

    // VIP角标逻辑
    let vipConfig: any = null
    if (Array.isArray(subscript_configs)) {
        vipConfig = subscript_configs.find((c: any) => c.url)
    }

    return (
        <View style={styles.bestMatchContainer}>
            <TouchableOpacity
                style={[
                    styles.bestMatchItem,
                    { backgroundColor: theme.bg_color }
                ]}
                onPress={onPress}
            >
                <View style={{ position: 'relative', display: 'flex' }}>
                    {/* VIP图标（数据驱动） */}
                    {vipConfig && (
                        <Image
                            source={{ uri: vipConfig.url }}
                            style={styles.vipIcon}
                        />
                    )}
                    <CoverImage
                        cover={item.imageUrl}
                        picSize={xmCarUIEle(140)}
                        coverSize={xmCarUIEle(156)}
                    />
                </View>
                <View style={[
                    styles.bestMatchImageContainer,
                ]}>
                    <Image
                        source={playerIcon}
                        style={styles.bestMatchPlayerIcon}
                    />
                </View>
                <View style={styles.bestMatchContent}>
                    <GlobalText
                        style={[styles.bestMatchTitle, { color: theme.textColor }]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {highlightText(item.title, searchText)}
                    </GlobalText>

                    <GlobalText
                        style={[styles.bestMatchSubtitle, { color: theme.search_item_subtitle_color }]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item.intro}
                    </GlobalText>

                    <View style={styles.playCountContainer}>
                        <Image
                            source={playIcon}
                            style={styles.playCountIcon}
                        />
                        <GlobalText
                            style={[styles.playCount, { color: theme.search_play_count_color }]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {formatPlayCount(item.play_count)}
                        </GlobalText>
                    </View>
                </View>
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    contentContainer: {
        marginTop: xmCarUIEle(16),
    },

    container: {
        flex: 1,
        marginBottom: xmCarUIEle(32),
    },
    bestMatchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: xmCarUIEle(32),
    },
    bestMatchItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: xmCarUIEle(16),
    },
    bestMatchImageContainer: {
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    bestMatchImage: {
        width: '100%',
        height: '100%',
    },
    bestMatchPlayerIcon: {
        position: 'absolute',
        left: xmCarUIEle(8),
        bottom: xmCarUIEle(8),
        width: xmCarUIEle(48),
        height: xmCarUIEle(48),
        zIndex: 1,
    },
    bestMatchContent: {
        marginLeft: xmCarUIEle(16),
        flex: 1,
    },
    bestMatchTitle: {
        fontSize: xmCarUIFont(28),
        fontWeight: 'bold',
        marginBottom: xmCarUIVSpace(8),
    },
    bestMatchSubtitle: {
        fontSize: xmCarUIFont(24),
        color: '#999',
        marginBottom: xmCarUIVSpace(8),
    },
    playCountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    playCountIcon: {
        width: xmCarUIEle(24),
        height: xmCarUIEle(24),
        marginRight: xmCarUIEle(8),
    },

    playButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: xmCarUIVSpace(8),
        backgroundColor: 'rgba(0, 0, 0, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: xmCarUIVSpace(4),
        borderRadius: xmCarUIEle(4),
        alignSelf: 'flex-start',
    },
    playIcon: {
        width: xmCarUIEle(24),
        height: xmCarUIEle(24),
        marginRight: 8,
    },
    playCount: {
        fontSize: xmCarUIFont(22),
        lineHeight: xmCarUIFont(28),
    },
    vipIcon: {
        position: 'absolute',
        left: 0,
        top: 0,
        width: xmCarUIEle(68),
        height: xmCarUIEle(30),
        zIndex: 2
    },
})

export default BestMatchItem 