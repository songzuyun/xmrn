import React, { useContext, useState, useEffect } from 'react';
import { View, Image, StyleSheet, TouchableOpacity, NativeModules } from 'react-native';
import { BetterImage, FastImage } from '@xmly/rn-components';
import { ThemeContext } from "../../../context/themeContext";
import PlayStatusContext, { PlaybackState } from "../../../context/playStatusContext";
import useApp from "../../../hooks/useApp";
import album_icon_pause from "../../../appImages/album_icon_pause";
import album_icon_play from "../../../appImages/album_icon_play";
import GlobalText from "../../../components/GlobalText";
import listen_history_tag from "../../../appImages/listen_history_tag";
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIVSpace } from "../../../utils/bigScreen";
import { TrackT } from "../../../types/tabContent";
import { useNavigation } from '@react-navigation/native';
import useRNImage from '../../../hooks/useRNImage';
import NativeRNAudioPlayer from '../../../specs/NativeRNAudioPlayer';
import { RootNavigationProps } from '../../../routes/type'

type Props = {
    track?: TrackT | any;
    activeOpacity?: number;
}

const TrackItem: React.FC<Props> = ({
    track, activeOpacity = 0.7
}) => {
    const theme = useContext(ThemeContext);
    const playStatus = useContext(PlayStatusContext);
    const { isDarkMode } = useApp();
    const { default_album_cover: defaultSource } = useRNImage();
    console.log('defaultSource = ', defaultSource)
    const imageUrl = track?.img || '';
    const title = track?.title || '';
    const displayedAlbumTitle = track?.album_title || '';
    const duration = formatDuration(track?.duration || 0);
    const playerId = String(track?.source_id || '');

    // 计算是否是当前播放的曲目
    const isCurrentMedia = playerId &&
        (playStatus.mediaInfo?.album_id === playerId.toString() ||
            playStatus.mediaInfo?.track_id === playerId.toString());

    const isPlaying = isCurrentMedia && playStatus.state === PlaybackState.STATE_PLAYING;
    const navigation = useNavigation<RootNavigationProps>()
    // 添加 useEffect 监听播放状态变化
    useEffect(() => {
        if (playerId) {
            // console.log(`曲目ID: ${playerId}, 当前状态: ${isPlaying ? '播放' : '暂停'}, isCurrentMedia: ${isCurrentMedia}`)
        }
    }, [playerId, playStatus.state, isCurrentMedia]);

    // 格式化音频时长
    function formatDuration(seconds: number): string {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        const finalMinutes = remainingSeconds >= 30 ? minutes + 1 : minutes;
        return `${finalMinutes}分钟`;
    }

    // 处理点击事件
    const handlePress = () => {
        if (track && track.album_id) {
            console.log('handlePress title = ' + track.title)
            // NativeRNAudioPlayer.playWithTrack(track.source_id.toString(), track.album_id.toString(), track.play_source || null)
            // navigation.navigate('PlayPage', { albumId: track.album_id.toString(),from:'声音听单' })
            navigation.navigate('AlbumDetailPage', {
                title: '',
                albumId: track.album_id
            })
        }
    };


    return (
        <TouchableOpacity
            onPress={handlePress}
            style={styles.container}
            activeOpacity={activeOpacity}
        >
            {/* 封面图 */}
            <View style={styles.coverContainer}>
                {/* 底层默认图片 */}
                <FastImage
                    source={defaultSource}
                    style={styles.coverImage}
                    resizeMode="cover"
                />

                {/* 上层实际图片 */}
                {imageUrl ? (
                    <FastImage
                        source={{ uri: imageUrl }}
                        style={[
                            styles.coverImage,
                            { position: 'absolute' }
                        ]}
                        resizeMode="cover"
                        onError={() => console.log('MediaCard图片加载失败:', imageUrl)}
                    />
                ) : null}

                {/* 播放状态图标 */}
                <Image
                    source={isPlaying ? album_icon_pause : album_icon_play}
                    style={styles.playIcon}
                    resizeMode="cover"
                />
            </View>

            <View style={styles.contentContainer}>
                {/* 声音标题 */}
                <GlobalText
                    style={[
                        styles.title,
                        { color: theme.titleColor }
                    ]}
                    numberOfLines={2}
                >
                    {title}
                </GlobalText>

                {/* 底部行 */}
                <View style={styles.bottomRow}>
                    {/* 专辑标题 */}
                    <GlobalText
                        style={[
                            styles.albumTitle,
                            { color: theme.regularTextColor }
                        ]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {`专辑：${displayedAlbumTitle}`}
                    </GlobalText>

                    {/* 时长信息 */}
                    <View style={styles.durationContainer}>
                        <View style={styles.iconWrapper}>
                            <Image
                                source={listen_history_tag}
                                style={[
                                    styles.durationIcon,
                                    { tintColor: theme.regularTextColor }
                                ]}
                                resizeMode="contain"
                            />
                        </View>
                        <GlobalText
                            style={[
                                styles.duration,
                                { color: theme.regularTextColor }
                            ]}
                        >
                            {duration}
                        </GlobalText>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        width: '100%',
        marginVertical: xmCarUIVSpace(16),
    },
    coverContainer: {
        position: 'relative',
        width: xmCarUIEle(126),
        height: xmCarUIEle(126),
        borderRadius: xmCarUIEle(6),
        overflow: 'hidden',
    },
    coverImage: {
        width: '100%',
        height: '100%',
    },
    playIcon: {
        position: 'absolute',
        left: xmCarUIHSpace(-4),
        bottom: xmCarUIVSpace(-8),
        width: xmCarUIEle(64),
        height: xmCarUIEle(64),
        resizeMode: 'cover',
    },
    contentContainer: {
        flex: 1,
        marginLeft: xmCarUIHSpace(24),
        justifyContent: 'center',
    },
    title: {
        fontSize: xmCarUIFont(28),
        marginBottom: xmCarUIVSpace(24),
        fontWeight: '500',
    },
    bottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'nowrap',
        height: xmCarUIFont(28),
        marginTop: xmCarUIVSpace(4),
    },
    albumTitle: {
        fontSize: xmCarUIFont(24),
        marginRight: xmCarUIHSpace(32),
        flexShrink: 1,
        lineHeight: xmCarUIFont(28),
    },
    durationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flexShrink: 0,
        height: '100%',
    },
    iconWrapper: {
        width: xmCarUIEle(16),
        height: xmCarUIFont(28),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: xmCarUIHSpace(4),
        marginTop: -xmCarUIVSpace(3),
    },
    durationIcon: {
        width: xmCarUIEle(26),
        height: xmCarUIEle(26),
    },
    duration: {
        fontSize: xmCarUIFont(24),
        lineHeight: xmCarUIFont(28),
        marginStart: xmCarUIHSpace(4),
    }
});

export default TrackItem;
