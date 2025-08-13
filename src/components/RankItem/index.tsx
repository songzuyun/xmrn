import React, {useContext} from 'react';
import {StyleSheet, Text, TouchableOpacity, View, Image} from 'react-native';
import {xmCarUIEle} from '../../utils/bigScreen';
import {AlbumT} from "../../types/tabContent";
import ic_play from '../../appImages/ic_play'
import GlobalText from "../GlobalText";
import {ThemeContext} from "../../context/themeContext";
import CoverImage from "./CoverImage";

interface RankItemProps {
    rank: number;
    album: AlbumT;
    onPress?: () => void;
}

const RankItem: React.FC<RankItemProps> = ({
                                               rank,
                                               album,
                                               onPress
                                           }) => {
    const theme = useContext(ThemeContext)

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            style={styles.container}
            onPress={onPress}>
            <Text style={[styles.rankNumber, {color: theme.rank_index_head_color}]}>{rank}</Text>
            <View style={styles.cover}>
                <CoverImage cover={album.cover.large?.url ?? album.cover.middle?.url}
                            tags={album.subscript_configs}
                            style={{
                                width: xmCarUIEle(138),
                                height: xmCarUIEle(120),
                            }}
                            maskScale={0.252}
                            payType={album.pay_type}
                            />
            </View>
            <View style={styles.contentContainer}>
                <View style={styles.textContainer}>
                    <Text style={[styles.title, {color: theme.album_title_color}]}
                          numberOfLines={2}>{album.title}</Text>
                    <View style={styles.playInfoContainer}>
                        <Image source={ic_play} style={[styles.playIcon, {tintColor: theme.album_subtitle_color}]}/>
                        <GlobalText
                            style={[styles.playCount, {color: theme.album_subtitle_color}]}>{formatPlayCount(album.play_count)}</GlobalText>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const formatPlayCount = (count: number): string => {
    if (count >= 100000000) {
        return `${(count / 100000000).toFixed(1)}亿`
    }
    if (count >= 10000) {
        return `${(count / 10000).toFixed(1)}万`
    }
    return `${count}`
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: xmCarUIEle(32),
    },
    rankNumber: {
        width: xmCarUIEle(26),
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
        marginBottom: xmCarUIEle(8),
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
    },
});

export default RankItem;
