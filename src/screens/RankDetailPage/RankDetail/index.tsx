import React, {useContext} from 'react'
import {View, StyleSheet, TouchableOpacity, NativeModules, Text, Image} from 'react-native'
import {ThemeContext} from '../../../context/themeContext'
import GlobalText from '../../../components/GlobalText'
import {xmCarUIEle} from '../../../utils/bigScreen'
import {RankDetailItem} from '../../../types/rankInfo'
import icon_play from '../../../appImages/icon_play'
import CoverImage from '../CoverImage'
import {useNavigation} from "@react-navigation/native";
import {RootNavigationProps} from "../../../routes/type";

type Props = {
    rank: number
    item: RankDetailItem
}

const RankDetail = ({rank, item}: Props) => {
    const theme = useContext(ThemeContext)
    const navigation = useNavigation<RootNavigationProps>()

    const handleJumpAlbumPage = () => {
        // navigation.navigate('AlbumDetailPage', {
        //     title: item.title,
        //     albumId: item.id,
        // })
        let url = `tingcar://open?msg_type=album&album_id=${item.id}`
        if (item.play_source !== null) {
            url += `&play_source=${item.play_source}`
        }
        NativeModules.Page.start(url)
    }

    // 格式化播放量
    function formatPlayCount(count: number): string {
        if (count >= 10000) {
            return `${(count / 10000).toFixed(1)}万`
        }
        return count.toString()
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
                        {color: rank <= 3 ? '#FF4444' : '#BBBBBB'}
                    ]}
                    numberOfLines={1}
                >
                    {rank}
                </Text>
            </View>
            <View style={styles.cover}>
                <CoverImage
                    cover={item.cover.large?.url ?? item.cover.middle?.url}
                    tags={item.subscript_configs}
                />
            </View>
            <View style={styles.contentContainer}>
                <View style={styles.textContainer}>
                    <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                    <View style={styles.playInfoContainer}>
                        <Image source={icon_play} style={styles.playIcon}/>
                        <GlobalText style={styles.playCount}>{formatPlayCount(item.play_count)}</GlobalText>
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
        width: xmCarUIEle(66),
        alignItems: 'center',
        justifyContent: 'center',
    },
    rankNumber: {
        fontSize: xmCarUIEle(38),
        fontWeight: 'bold',
    },
    cover: {
        marginStart: xmCarUIEle(16),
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
        color: '#333333',
        marginBottom: xmCarUIEle(8),
    },
    playCount: {
        fontSize: xmCarUIEle(24),
        color: '#999999',
    },
    playInfoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    playIcon: {
        width: xmCarUIEle(24),
        height: xmCarUIEle(24),
        marginRight: xmCarUIEle(8),
        tintColor: '#999999',
    }
})

export default RankDetail
