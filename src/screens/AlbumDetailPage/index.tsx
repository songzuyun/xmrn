import React, { useContext, useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    useWindowDimensions,
} from 'react-native';
import {useRoute, RouteProp} from '@react-navigation/native';
import {RootStackParamList} from '../../routes/type';
import Header from '../../components/Header';
import {ThemeContext} from '../../context/themeContext';
import {xmCarUIEle} from "../../utils/bigScreen";
import CoverImage from "./CoverImage";
import {FetchStatus} from '../../types/fetchStatus';
import CommonView from '../../components/CommonView';
import default_none_wifi from '../../appImages/default_none_wifi';
import {requestAlbumDetail} from "../../services/requestAlbumList";
import {AlbumDetailData} from "../../types/tabContent";
import PlayStatusContext, {PlaybackState} from '../../context/playStatusContext';
import {NativeModules} from 'react-native';
import album_icon_pause from "../../appImages/album_icon_pause";
import album_icon_play from "../../appImages/album_icon_play";

type AlbumDetailPageRouteProp = RouteProp<RootStackParamList, 'AlbumDetailPage'>;

const AlbumDetailPage: React.FC = () => {
    const theme = useContext(ThemeContext);
    const playStatus = useContext(PlayStatusContext);
    const route = useRoute<AlbumDetailPageRouteProp>();
    const {title, albumId} = route.params;
    const [albumDetail, setAlbumDetail] = useState<AlbumDetailData>();
    const [fetchStatus, setFetchStatus] = useState<FetchStatus>(FetchStatus.UNSET);
    const [isCurrentAlbum, setIsCurrentAlbum] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const {width, height} = useWindowDimensions();
    // const isLandscape = useMemo(() => width > height, [width, height]);
    const isLandscape = true

    useEffect(() => {
        fetchAlbumDetail();
    }, []);

    useEffect(() => {
        const currentAlbum = playStatus.mediaInfo?.album_id === albumId.toString();
        setIsCurrentAlbum(currentAlbum);
        setIsPlaying(currentAlbum && playStatus.state === PlaybackState.STATE_PLAYING);
        setIsPaused(currentAlbum && playStatus.state === PlaybackState.STATE_PAUSED);
    }, [playStatus.state, playStatus.mediaInfo?.album_id, albumId]);

    const fetchAlbumDetail = async () => {
        try {
            setFetchStatus(FetchStatus.loading);
            const res = await requestAlbumDetail(albumId);
            const data: AlbumDetailData = JSON.parse(res);
            setAlbumDetail(data);
            setFetchStatus(FetchStatus.finished);
        } catch (error) {
            console.error('获取专辑详情失败:', error);
            setFetchStatus(FetchStatus.error);
        }
    };

    const handleRetry = () => {
        fetchAlbumDetail();
    };

    const getPlayButtonText = () => {
        if (isCurrentAlbum) {
            if (isPlaying) {
                return '暂停播放';
            } else if (isPaused) {
                return '继续播放';
            }
        }
        return '开始播放';
    };

    const handlePlayPauseClick = () => {

        if (isCurrentAlbum) {
            if (isPlaying) {
                NativeModules.RNAudioPlayer.pause()
            } else if (isPaused) {
                NativeModules.RNAudioPlayer.play()
            } else {
                NativeModules.RNAudioPlayer.playWithAlbum(albumId, albumDetail?.play_source)
            }
        } else {
            NativeModules.RNAudioPlayer.playWithAlbum(albumId, albumDetail?.play_source)
        }
    };

    const getPlayButtonContent = () => {
        return (
            <View style={styles.playButtonContent}>
                <Image
                    source={
                        isPlaying && isCurrentAlbum
                            ? album_icon_pause
                            : album_icon_play
                    }
                    style={styles.playIcon}
                    resizeMode="cover"
                />
                <Text style={styles.playButtonText}>{getPlayButtonText()}</Text>
            </View>
        )
    }

    if (fetchStatus === FetchStatus.loading) {
        return (
            <View style={[styles.container, {backgroundColor: theme.bg_color}]}>
                <View style={styles.loadingContainer}>
                    <Text style={{textAlign: 'center'}}>加载中...</Text>
                </View>
            </View>
        );
    }

    if (fetchStatus === FetchStatus.error) {
        return (
            <View style={[styles.container, {backgroundColor: theme.bg_color}]}>
                <CommonView
                    label='噢，你的网络出国旅游了'
                    renderImage={() => {
                        return (
                            <Image
                                style={{
                                    width: xmCarUIEle(240),
                                    height: xmCarUIEle(240),
                                }}
                                source={default_none_wifi}
                            />
                        )
                    }}
                    handlePress={handleRetry}
                />
            </View>
        );
    }

    if (!albumDetail) {
        return null;
    }

    const LandscapeHeader = (
        <>
            <View style={styles.headerLandscape}><Header/></View>
            <ScrollView style={styles.scrollView}>
                <View style={styles.landscapeContainer}>
                    <View style={styles.leftContent}>
                        <CoverImage
                            cover={albumDetail.cover?.middle?.url}
                            tags={albumDetail.subscript_configs}
                        />
                    </View>
                    <View style={styles.rightContent}>
                        <Text style={[styles.albumTitle, {color: theme.titleColor}]}
                              numberOfLines={1}>{albumDetail.title}</Text>
                        <View style={styles.authorContainerLandscape}>
                            <Image
                                source={{uri: albumDetail.announcer?.avatar_url}}
                                style={styles.avatar}
                            />
                            <Text
                                style={[styles.authorName, {color: theme.textColor}]}>{albumDetail.announcer?.nickname}</Text>
                        </View>
                        <Text
                            style={[styles.statsText, styles.statsTextLandscape, {color: theme.regularTextColor}]}>播放量{' '}
                            <Text style={styles.statsNumber}>{formatPlayCount(albumDetail.play_count)}</Text>
                            {' · '}连载集数{' '}
                            <Text style={styles.statsNumber}>{albumDetail.include_track_count}</Text>
                        </Text>
                        <View style={styles.actionButtonsLandscape}>
                            <TouchableOpacity
                                activeOpacity={1}
                                style={[styles.playButton]}
                                onPress={handlePlayPauseClick}>
                                {getPlayButtonContent()}
                            </TouchableOpacity>
                            <TouchableOpacity
                                activeOpacity={1}
                                style={[styles.subscribeButton]}
                                onPress={() => {
                                }}>
                                <Text style={[styles.subscribeButtonText, {color: theme.textColor}]}>免费订阅</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </>
    )

    const PortraitHeader = (
        <>
            <View style={styles.headerPortrait}><Header/></View>
            <ScrollView style={styles.scrollView}>
                <View style={styles.portraitContainer}>
                    <View style={styles.centerContent}>
                        <CoverImage
                            cover={albumDetail.cover?.middle?.url}
                            tags={albumDetail.subscript_configs}
                        />
                    </View>
                    <View style={styles.infoContentPortrait}>
                        <Text style={[styles.albumTitle, {color: theme.titleColor}]}
                              numberOfLines={1}>{albumDetail.title}</Text>
                        <View style={styles.authorContainerPortrait}>
                            <Image
                                source={{uri: albumDetail.announcer?.avatar_url}}
                                style={styles.avatar}
                            />
                            <Text
                                style={[styles.authorName, {color: theme.textColor}]}>{albumDetail.announcer?.nickname}</Text>
                        </View>
                        <Text
                            style={[styles.statsText, styles.statsTextPortrait, {color: theme.regularTextColor}]}>播放量{' '}
                            <Text style={styles.statsNumber}>{formatPlayCount(albumDetail.play_count)}</Text>
                            {' · '}连载集数{' '}
                            <Text style={styles.statsNumber}>{albumDetail.include_track_count}</Text>
                        </Text>
                        <View style={styles.actionButtonsPortrait}>
                            <TouchableOpacity
                                activeOpacity={1}
                                style={[styles.playButton]}
                                onPress={handlePlayPauseClick}>
                                {getPlayButtonContent()}
                            </TouchableOpacity>
                            <TouchableOpacity
                                activeOpacity={1}
                                style={[styles.subscribeButton]}
                                onPress={() => {
                                }}>
                                <Text style={[styles.subscribeButtonText, {color: theme.textColor}]}>免费订阅</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </>)

    return (
        <View style={[styles.container, {backgroundColor: theme.bg_color}]}>
            {isLandscape ? LandscapeHeader: PortraitHeader}
        </View>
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
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    centerContent: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: xmCarUIEle(24),
        width: '100%',
    },
    infoContentPortrait: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: xmCarUIEle(16),
    },
    leftContent: {
        marginRight: xmCarUIEle(56),
    },
    rightContent: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    albumTitle: {
        fontSize: xmCarUIEle(40),
        fontWeight: 'bold',
        flex: 1,
        textAlignVertical: 'center',
    },
    authorName: {
        fontSize: xmCarUIEle(24),
        textAlignVertical: 'center',
    },
    statsText: {
        fontSize: xmCarUIEle(20),
        textAlignVertical: 'center',
        textAlign: 'center',
        marginBottom: xmCarUIEle(8),
    },
    playButton: {
        height: xmCarUIEle(64),
        width: xmCarUIEle(240),
        borderRadius: xmCarUIEle(6),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: xmCarUIEle(12),
        backgroundColor: '#FF4444',
    },
    playButtonText: {
        color: '#FFFFFF',
        fontSize: xmCarUIEle(24),
        fontWeight: '600',
    },
    subscribeButton: {
        height: xmCarUIEle(64),
        width: xmCarUIEle(240),
        borderRadius: xmCarUIEle(6),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#EAEDF0',
    },
    subscribeButtonText: {
        fontSize: xmCarUIEle(24),
        fontWeight: '600',
    },
    authorContainerLandscape: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        marginTop: xmCarUIEle(8),
        marginBottom: xmCarUIEle(8),
    },
    authorContainerPortrait: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: xmCarUIEle(8),
        marginBottom: xmCarUIEle(8),
        width: '100%',
    },
    avatar: {
        width: xmCarUIEle(40),
        height: xmCarUIEle(40),
        borderRadius: xmCarUIEle(40),
        marginRight: xmCarUIEle(8),
    },
    statsNumber: {
        color: '#131313',
    },
    playButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    playIcon: {
        width: xmCarUIEle(30),
        height: xmCarUIEle(30),
        marginRight: xmCarUIEle(8),
    },
    statsTextLandscape: {
        textAlign: 'left',
        marginBottom: 0,
    },
    statsTextPortrait: {
        textAlign: 'center',
        marginBottom: xmCarUIEle(8),
    },
    actionButtonsLandscape: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        flex: 1,
        marginTop: 0,
        width: 'auto',
    },
    actionButtonsPortrait: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: xmCarUIEle(16),
        width: '100%',
    },
    portraitContainer: {
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
    },
    landscapeContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        width: '100%',
        paddingHorizontal: xmCarUIEle(88),
        paddingTop: xmCarUIEle(20),
        paddingBottom: xmCarUIEle(56),
    },
    headerLandscape: {
        height: xmCarUIEle(60),
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: 'transparent',
        paddingLeft: xmCarUIEle(32),
    },
    headerPortrait: {
        height: xmCarUIEle(60),
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: 'transparent',
        paddingLeft: xmCarUIEle(32),
    },
});

export default AlbumDetailPage;
