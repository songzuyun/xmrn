import React from 'react'
import { View, StyleSheet, Image, Text, TouchableOpacity } from 'react-native'
import { xmCarUIEle, xmCarUIFont, xmCarUIVSpace } from '../../../utils/bigScreen'
import { ThemeContext } from '../../../context/themeContext'
import { useContext } from 'react'
import CoverImage from '../CoverImage'

export interface BestMatchItemData {
    id: number
    title: string
    imageUrl: string
    intro: string | null
    play_count: number
    playCount: string
}

interface Props {
    item: BestMatchItemData
    onPress: () => void
    searchText: string
}

const BestMatchItem = ({ item, onPress, searchText }: Props) => {
    const theme = useContext(ThemeContext)
    const imageSize = xmCarUIEle(120)

    const formatPlayCount = (count: number): string => {
        if (count >= 100000000) {
            return (count / 100000000).toFixed(1) + '亿'
        } else if (count >= 10000) {
            return (count / 10000).toFixed(1) + '万'
        }
        return count.toString()
    }

    const highlightText = (text: string, highlight: string) => {
        if (!text || !highlight) {
            return <Text>{text || ''}</Text>
        }

        try {
            const parts = text.split(new RegExp(`(${highlight})`, 'gi'))
            return (
                <Text>
                    {parts.map((part, i) =>
                        part.toLowerCase() === highlight.toLowerCase() ? (
                            <Text key={i} style={{ color: '#ff4d4f' }}>{part}</Text>
                        ) : (
                            <Text key={i}>{part}</Text>
                        )
                    )}
                </Text>
            )
        } catch (error) {
            return <Text>{text}</Text>
        }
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
                <View style={[
                    styles.bestMatchImageContainer,
                ]}>
                    <CoverImage
                        cover={item.imageUrl}
                        picSize={xmCarUIEle(140)}
                        coverSize={xmCarUIEle(156)}
                    />
                    <Image
                        source={require('../../../images/icon_player.webp')}
                        style={styles.bestMatchPlayerIcon}
                    />
                </View>
                <View style={styles.bestMatchContent}>
                    <Text
                        style={[styles.bestMatchTitle, { color: theme.textColor }]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {highlightText(item.title, searchText)}
                    </Text>
                    {item.intro && (
                        <Text
                            style={[styles.bestMatchSubtitle, { color: theme.textColor }]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item.intro}
                        </Text>
                    )}
                    <View style={styles.playCountContainer}>
                        <Image
                            source={require('../../../images/icon_play_small.webp')}
                            style={styles.playCountIcon}
                        />
                        <Text
                            style={styles.bestMatchPlayCount}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {formatPlayCount(item.play_count)}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    contentContainer: {
        marginTop: xmCarUIVSpace(16),
    },

    container: {
        flex: 1,
        marginBottom: xmCarUIVSpace(32),
    },
    bestMatchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: xmCarUIVSpace(32),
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
    bestMatchPlayCount: {
        fontSize: xmCarUIFont(24),
        color: '#999',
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
})

export default BestMatchItem 