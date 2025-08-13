import React, {useContext} from 'react'
import {View, StyleSheet, TouchableOpacity, NativeModules, Text, Image} from 'react-native'
import {ThemeContext} from '../../../context/themeContext'
import GlobalText from '../../../components/GlobalText'
import {xmCarUIEle} from '../../../utils/bigScreen'
import {RankDetailItem} from '../../../types/rankInfo'
import ic_play from '../../../appImages/ic_play'
import {useNavigation} from "@react-navigation/native";
import {RootNavigationProps} from "../../../routes/type";
import CoverImage from "../../../components/RankItem/CoverImage";

type Props = {
    rank: number
    item: RankDetailItem
}

const RankDetail = ({rank, item}: Props) => {
    const theme = useContext(ThemeContext)
    const navigation = useNavigation<RootNavigationProps>()

    const handleJumpAlbumPage = () => {
        navigation.navigate('AlbumDetailPage', {
            title: item.title,
            albumId: item.id,
        })
    }

    // 格式化播放量
    const formatPlayCount = (count: number): string => {
        if (count >= 100000000) {
            return `${(count / 100000000).toFixed(1)}亿`
        }
        if (count >= 10000) {
            return `${(count / 10000).toFixed(1)}万`
        }
        return `${count}`
    }

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            style={styles.container}
            onPress={handleJumpAlbumPage}>
            <View style={styles.rankContainer}>
                <Text
                    style={[
                        styles.rankNumber,
                        {color: rank <= 3 ? theme.rank_index_head_color : theme.rank_index_tail_color}
                    ]}
                    numberOfLines={1}
                >
                    {rank}
                </Text>
            </View>
            <View style={styles.cover}>
                <CoverImage
                    cover={item.img}
                    tags={item.subscript_configs}
                    style={{
                        width: xmCarUIEle(145),
                        height: xmCarUIEle(126),
                    }}
                    maskScale={0.25}
                    payType={item.pay_type}
                />
            </View>
            <View style={styles.contentContainer}>
                <View style={styles.textContainer}>
                    <Text style={[styles.title, {color: theme.album_title_color}]}
                          numberOfLines={1}>{item.title}</Text>
                    <View style={styles.playInfoContainer}>
                        <Image source={ic_play} style={[styles.playIcon, {tintColor: theme.album_subtitle_color}]}/>
                        <GlobalText
                            style={[styles.playCount, {color: theme.album_subtitle_color}]}>{formatPlayCount(item.play_count)}</GlobalText>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: xmCarUIEle(32),
    },
    rankContainer: {
        width: xmCarUIEle(100),
        alignItems: 'center',
        justifyContent: 'center',
    },
    rankNumber: {
        fontSize: xmCarUIEle(38),
        fontWeight: 'bold',
    },
    cover: {
    },
    contentContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginStart: xmCarUIEle(24),
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: xmCarUIEle(28),
        marginBottom: xmCarUIEle(16),
    },
    playCount: {
        fontSize: xmCarUIEle(24),
        lineHeight: xmCarUIEle(30),
    },
    playInfoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    playIcon: {
        width: xmCarUIEle(24),
        height: xmCarUIEle(24),
        marginRight: xmCarUIEle(8),
    }
})

export default RankDetail
