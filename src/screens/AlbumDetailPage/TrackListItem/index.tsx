import React, {useContext} from 'react'
import {View, StyleSheet, TouchableOpacity, Image} from 'react-native'
import GlobalText from '../../../components/GlobalText'
import {
    xmCarUIEle, xmCarUIFont,
    xmCarUIHSpace,
    xmCarUIVSpace,
} from '../../../utils/bigScreen'
import {TrackItem} from '../../../context/AlbumListContext'
import {ThemeContext} from '../../../context/themeContext'
import listen_history_tag from "../../../appImages/listen_history_tag";
import icon_play from "../../../appImages/icon_play";
import player_list_current_icon from "../../../appImages/player_list_current_icon";

interface TrackListItemProps {
    item: TrackItem
    index: number
    isCurrentPlaying: boolean
    onPress?: () => void
}

const TrackListItem: React.FC<TrackListItemProps> = ({item, index, isCurrentPlaying, onPress}) => {
    const theme = useContext(ThemeContext)
    return (
        <TouchableOpacity
            activeOpacity={1}
            style={styles.itemContainer}
            onPress={onPress}
        >
            <View style={styles.leftIcon}>
                {isCurrentPlaying ? (
                    <View style={styles.playingIconContainer}>
                        <Image source={player_list_current_icon} style={styles.playingIcon}/>
                    </View>
                ) : <GlobalText style={[styles.indexText, {color: theme.titleColor}]}>{item.playIndex}</GlobalText>}
            </View>
            <View style={styles.content}>
                <GlobalText style={[styles.title, {color: theme.titleColor}]}
                            numberOfLines={2}>{item.title}</GlobalText>
                <View style={styles.infoRow}>
                    <View style={styles.durationInfo}>
                        <View style={styles.iconWrapper}>
                            <Image
                                source={listen_history_tag}
                                style={[
                                    styles.durationIcon,
                                    {tintColor: theme.regularTextColor}
                                ]}
                                resizeMode="contain"
                            />
                        </View>
                        <GlobalText
                            style={[styles.durationContent, {color: theme.regularTextColor}]}>{item.duration}</GlobalText>
                    </View>
                    <GlobalText
                        style={[styles.infoText, {color: theme.regularTextColor}]}>{item.updateTime}</GlobalText>
                    <View style={styles.playInfoContainer}>
                        <Image source={icon_play} style={[styles.playIcon, {tintColor: theme.regularTextColor}]}/>
                        <GlobalText
                            style={[styles.playCount, {color: theme.regularTextColor}]}>{item.playCount}</GlobalText>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    )
}

// 格式化音频时长
function formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    const finalMinutes = remainingSeconds >= 30 ? minutes + 1 : minutes;
    return `${finalMinutes}分钟`;
}

const styles = StyleSheet.create({
    itemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: xmCarUIVSpace(22),
        paddingHorizontal: xmCarUIHSpace(24),
        backgroundColor: 'white',
    },
    leftIcon: {
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: xmCarUIHSpace(16),
    },
    playingIconContainer:{
        width: xmCarUIEle(64),
        height: xmCarUIEle(64),
        alignItems: 'center',
        justifyContent: 'center',
    },
    playingIcon: {
        width: xmCarUIEle(32),
        height: xmCarUIEle(32),
    },
    indexText: {
        fontSize: xmCarUIEle(32),
        fontWeight: 'bold',
        width: xmCarUIEle(64),
        height: xmCarUIEle(64),
        textAlign: 'center',
        textAlignVertical: 'center',
    },
    waveIcon: {
        width: xmCarUIEle(24),
        height: xmCarUIEle(24),
    },
    content: {
        flex: 1,
        flexDirection: 'column',
        marginStart: xmCarUIEle(16),
    },
    title: {
        fontSize: xmCarUIEle(28),
        fontWeight: 'bold',
        lineHeight: xmCarUIEle(32),
    },
    infoRow: {
        marginTop: xmCarUIEle(11),
        flexDirection: 'row',
        alignItems: 'center',
    },
    durationInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconWrapper: {
        width: xmCarUIEle(16),
        height: xmCarUIFont(28),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: xmCarUIHSpace(4),
    },
    durationIcon: {
        width: xmCarUIEle(24),
        height: xmCarUIEle(24),
    },
    durationContent: {
        fontSize: xmCarUIEle(24),
        marginRight: xmCarUIHSpace(16),
        marginStart: xmCarUIEle(8),
    },
    playInfoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginStart: xmCarUIEle(48),
    },
    playIcon: {
        width: xmCarUIEle(24),
        height: xmCarUIEle(24),
    },
    playCount: {
        fontSize: xmCarUIEle(24),
        marginStart: xmCarUIEle(8),
    },
    infoIcon: {
        width: xmCarUIEle(24),
        height: xmCarUIEle(20),
    },
    infoText: {
        fontSize: xmCarUIEle(24),
        marginStart: xmCarUIEle(48),
    },
})

export default TrackListItem
