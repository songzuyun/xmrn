import React, { memo, useCallback, useContext, useMemo, useEffect } from "react";
import { Image, StyleSheet, TouchableOpacity, View, NativeModules } from "react-native";
import { FastImage } from "@xmly/rn-components";
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIVSpace } from "../../../utils/bigScreen";
import useApp from "../../../hooks/useApp";
import { ThemeContext } from "../../../context/themeContext";
import PlayStatusContext, { PlaybackState } from "../../../context/playStatusContext";
import GlobalText from "../../../components/GlobalText";
import { TrackT, AlbumT } from "../../../types/tabContent";
import { useNavigation } from '@react-navigation/native';
import useRNImage from '../../../hooks/useRNImage';
import album_icon_pause from "../../../appImages/album_icon_pause";
import album_icon_play from "../../../appImages/album_icon_play";
import listen_history_tag from "../../../appImages/listen_history_tag";
import NativeRNAudioPlayer from '../../../specs/NativeRNAudioPlayer';
import { RootNavigationProps } from '../../../routes/type';
import { EntryPlayPageFrom } from "../../../utils/traceUtil";

type Props = {
    album?: AlbumT | null;
    track?: TrackT | null;
    played_secs: number;
    activeOpacity?: number;
}

const TrackItem: React.FC<Props> = ({
    album, track, played_secs, activeOpacity = 0.7
}) => {
    const theme = useContext(ThemeContext);
    const playStatus = useContext(PlayStatusContext);
    const { isDarkMode } = useApp();
    const { default_album_cover: defaultSource } = useRNImage();
    const navigation = useNavigation<RootNavigationProps>();

    const imageUrl = track?.img || '';
    const title = track?.title || '';
    const displayedAlbumTitle = `专辑：${album?.title}`;
    const duration = formatDuration(track?.duration || 0);
    const playerId = String(track?.id || '');
    const position = played_secs || 0;
    const progress = track?.duration ? Math.floor((position / track.duration) * 100) : 0;
    const progressText = progress >= 100 ? '已播完' : `已播${Math.max(progress, 1)}%`;
    // 计算是否是当前播放的曲目
    const isCurrentMedia = playerId &&
        (playStatus.mediaInfo?.album_id === playerId.toString() ||
            playStatus.mediaInfo?.track_id === playerId.toString());

    const isPlaying = isCurrentMedia && playStatus.state === PlaybackState.STATE_PLAYING;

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
            // NativeRNAudioPlayer.playWithTrack(track.track_id.toString(), track.album_id.toString(), track.play_source || null)
            // navigation.navigate('PlayPage', { albumId: track.album_id.toString(), from: '播放历史' })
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
                        { color: theme.listColor }
                    ]}
                    numberOfLines={2}
                >
                    {title}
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
                    <GlobalText
                        style={[
                            styles.progress,
                            { color: progress >= 100 ? theme.regularTextColor : '#FF7C3Ab3' }
                        ]}
                    >
                        {progressText}
                    </GlobalText>
                </View>

                {/* 专辑标题 */}
                <GlobalText
                    style={[
                        styles.albumTitle,
                        { color: theme.regularTextColor }
                    ]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                >
                    {displayedAlbumTitle}
                </GlobalText>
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
        justifyContent: 'space-between',
    },
    title: {
        fontSize: xmCarUIFont(28),
        lineHeight: xmCarUIFont(34),
        fontWeight: '500',
    },
    durationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: xmCarUIVSpace(4),
    },
    albumTitle: {
        fontSize: xmCarUIFont(24),
        lineHeight: xmCarUIFont(28),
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
    },
    progress: {
        fontSize: xmCarUIFont(24),
        lineHeight: xmCarUIFont(28),
        marginStart: xmCarUIVSpace(32),
    }
});

export default TrackItem;
