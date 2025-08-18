import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    useWindowDimensions,
    Animated,
    NativeSyntheticEvent,
    NativeScrollEvent,
    ScrollView,
    RefreshControl,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList, RootNavigationProps, AlbumDetailPageNavigationProp } from '../../routes/type';
import Header from '../../components/Header';
import { ThemeContext } from '../../context/themeContext';
import { xmCarUIEle, xmCarUIFont, xmCarUIShortFont } from "../../utils/bigScreen";
import CoverImage from "./CoverImage";
import { FetchStatus } from '../../types/fetchStatus';
import CommonView from '../../components/CommonView';
import default_none_wifi from '../../appImages/default_none_wifi';
import { requestAlbumDetail } from "../../services/requestAlbumList";
import { AlbumDetailData } from "../../types/tabContent";
import PlayStatusContext, { PlaybackState } from '../../context/playStatusContext';
import { NativeModules } from 'react-native';
import useApp from "../../hooks/useApp";
import { safetyToString } from "@xmly/rn-utils";
import TrackList from "./TrackList";
import { GlobalEventEmitter } from '@xmly/rn-sdk';
import IconFont from '../../components/IconFont';
import { IconMap } from '../../constants/iconMap';
import { PageType } from "../../types/pageType";
import img_album_cover from '../../appImages/img_album_cover_shape'
// import StickyHeader from "react-native-stickyheader";
import TitleHeader from "./TitleHeader";
import StatusBarView from '../../components/StatusBarView';
import NativeToast from '../../specs/NativeToast';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import NativeAccount from '../../specs/NativeAccount';
import NativePage from '../../specs/NativePage';
import NativeAlbumDetail from '../../specs/NativeAlbumDetail';
import { InViewPort } from '@xmly/rn-components/dist/InViewPort';
import { ListFooterInViewPortGroupName } from '../../constants';
import DefaultLoading from '../../components/DefaultLoading';
import { EntryPlayPageFrom } from '../../utils/traceUtil';
import { getTracksByAlbumId, getTracksByTrackId, getSubscribe, getUnsubscribe } from "../../services/api";
import { getParamsFromUrl } from "../../utils";

type AlbumDetailPageRouteProp = RouteProp<RootStackParamList, 'AlbumDetailPage'>;

interface PageInfo {
    historyMediaId: string;
    targetPosition: number;
}

export interface TrackItem {
    mediaId: string
    playIndex: string
    title: string
    orderNum: string
    duration: string
    updateTime: string
    createTime: string
    playCount: string
    tagUrlList: string[]
}

export interface PageData<TrackItem> {
    items: TrackItem[]
    hasPrevious: boolean
    hasNext: boolean
    totalPage: number
    totalCount: number
}

const AlbumDetailPage: React.FC<AlbumDetailPageNavigationProp> = ({ route, navigation }) => {
    const theme = useContext(ThemeContext);
    const playStatus = useContext(PlayStatusContext);
    const { title, albumId, fromScheme } = route.params;
    const { isDarkMode, userInfo } = useApp();
    const [albumDetail, setAlbumDetail] = useState<AlbumDetailData>();
    const [fetchStatus, setFetchStatus] = useState<FetchStatus>(FetchStatus.UNSET);
    const [isCurrentAlbum, setIsCurrentAlbum] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [trackData, setTrackData] = useState<PageData<TrackItem> | null>(null);
    const [historyMediaId, setHistoryMediaId] = useState<string | null>(null);
    const [targetPosition, setTargetPosition] = useState<number | null>(null);
    const { width, height } = useWindowDimensions();
    const isLandscape = useMemo(() => width > height, [width, height]);
    const [isInOrder, setIsInOrder] = useState(true)
    const scrollY = useRef(new Animated.Value(0));
    const headerRef = useRef<View>(null);
    const [headerHeight, setHeaderHeight] = useState(0);
    const [isSticky, setIsSticky] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [hasPrevious, setHasPrevious] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const scrollViewRef = useRef<ScrollView>(null);
    const [refreshing, setRefreshing] = React.useState(false);

    // 添加InViewPort支持
    const listFooterInViewChecker = useRef(
        InViewPort.getCheckBatcher(ListFooterInViewPortGroupName),
    ).current;

    // 处理Scheme打开APP
    useEffect(() => {
        if (trackData && fromScheme) {
            const currentAlbumId = playStatus.mediaInfo?.album_id
            const currentTrackId = playStatus.mediaInfo?.track_id
            const firstTrack = trackData?.items?.[0]
            const { album_id: first_album_id, track_id: first_track_id } = getParamsFromUrl(firstTrack.mediaId)
            if (!currentTrackId || safetyToString(currentAlbumId) !== safetyToString(first_album_id)) {
                // NativeRNAudioPlayer.playWithMediaId(firstTrack.mediaId);
                NativeRNAudioPlayer.playWithAlbum(albumId.toString(), albumDetail?.play_source);

            }
        }
    }, [trackData]);

    useEffect(() => {
        const unsubscribeBlur = navigation.addListener('blur', () => {
            // 页面失去焦点时退出全屏
            NativeAlbumDetail.release();
        });
        return () => {
            listFooterInViewChecker.dispose({ abort: true });
            unsubscribeBlur()
        };
    }, []);

    const onHeaderLayout = useCallback(() => {
        if (headerRef.current) {
            headerRef.current.measure((x, y, width, height) => {
                setHeaderHeight(height)
            });
        }
    }, []);

    useEffect(() => {
        console.log('🎵🎵🎵 注册事件监听器 albumId ' + albumId);
        fetchAlbumDetail();
        NativeAlbumDetail.init(safetyToString(albumId), true).then((_) => {
            // 初始化完成后再加载声音数据
            NativeAlbumDetail.loadList()
        });

        const trackDataChangeListener = GlobalEventEmitter.addListener(
            'onAlbumDataChanged',
            (data: PageData<TrackItem>) => {
                handleTrackDataChange(data)
            }
        )

        const pageInfoChangeListener = GlobalEventEmitter.addListener(
            'onPageInfoChanged',
            handlePageInfoChange)

        const trackListOrderChangedListener = GlobalEventEmitter.addListener(
            'onTrackListOrderChanged',
            (data: { isInOrder: boolean }) => {
                handleTrackListOrderChange(data);
            }
        )



        return () => {
            console.log('🎵🎵🎵 移除事件监听器');
            pageInfoChangeListener.remove()
            trackDataChangeListener.remove();
            trackListOrderChangedListener.remove();
        };
    }, [albumId]);

    useEffect(() => {
        const currentAlbum = playStatus.mediaInfo?.album_id === albumId.toString();
        setIsCurrentAlbum(currentAlbum);
        console.log(`🎵🎵🎵 是否是当前专辑在播放:${currentAlbum},当前专辑id:${playStatus.mediaInfo?.album_id},当前音乐id:${playStatus.mediaInfo?.track_id}`);
        setIsPlaying(currentAlbum && playStatus.state === PlaybackState.STATE_PLAYING);
        setIsPaused(currentAlbum && playStatus.state === PlaybackState.STATE_PAUSED);
    }, [playStatus.state, playStatus.mediaInfo?.album_id, albumId]);

    useEffect(() => {
        if (albumDetail) {
            setIsSubscribed(albumDetail.is_subscribed);
            // 加载列表
            console.log('🎵🎵🎵 开始加载列表，albumId:', albumId)
            // NativeAlbumDetail.loadList();
        }
    }, [albumDetail]);

    const handleTrackDataChange = (data: PageData<TrackItem>): void => {
        setRefreshing(false)
        setIsLoadingMore(false)
        if (data && data.items) {
            console.log('🎵🎵🎵 handleTrackDataChange 长度:', data.items.length, 'hasMore', data.hasNext)
            setTrackData(data)
            setHasPrevious(data.hasPrevious)
            setHasMore(data.hasNext)
        }
    }

    const handlePageInfoChange = (info: PageInfo): void => {
        console.log('🎵🎵🎵handlePageInfoChange🎵🎵🎵', info);
        if (info.historyMediaId) {
            setHistoryMediaId(info.historyMediaId)
        }
        if (info.targetPosition) {
            setTargetPosition(info.targetPosition)
        }
    }

    const handleTrackListOrderChange = (data: { isInOrder: boolean }): void => {
        console.log('🎵🎵🎵 handleTrackListOrderChange 被调用，参数:', data);
        setIsInOrder(data.isInOrder);
        if (data.isInOrder) {
            console.log('🎵🎵🎵 顺序播放模式');
        } else {
            console.log('🎵🎵🎵 倒序播放模式');
        }
    }

    const fetchAlbumDetail = async () => {
        try {
            setFetchStatus(FetchStatus.loading);
            console.log('🎵🎵🎵 fetchAlbumDetail albumId ' + albumId);
            // const res = await requestAlbumDetail(String(albumId.toString()));
            // const data: AlbumDetailData = JSON.parse(res);
            // setAlbumDetail(data);
            // console.log('--------requestAlbumDetail', data);


            const response = await getTracksByAlbumId({ album_id: String(albumId.toString()), page: 1, limit: 1 }) // 只拿专辑信息，不需要声音列表
            console.log('------albumDetail', response);
            const res = response.data
            // 专辑详情只取album和play_count，列表用原生的逻辑
            const formatRes = {
                ...res.album,
                is_subscribed: res.album.is_subscribe,
                play_count: res.album.play_count
            }
            setAlbumDetail(formatRes);
            // console.log('------formatRes', formatRes);

            setFetchStatus(FetchStatus.finished);
            // 专辑：付费类型(0=免费,1=vip,2=单购,3=限免,4=vip|单购,5=vip抢先听(免费专辑含vip声音),6=ximi会员,7=ximi会员|单购,8=儿童会员,9=儿童会员|单购,10=svip,11=svip|单购)
            if ([2, 8, 9, 10, 11].includes(res.album.pay_type) && !res.album.is_authorized) {
                NativeToast.showToast('播放改音频需前往喜马拉雅手机端app购买')
            }
        } catch (error) {
            console.error('获取专辑详情失败:', error);
            setFetchStatus(FetchStatus.error);
        }
    };

    const handleRefresh = async () => {
        console.log('🎵🎵🎵 handleRefresh');
        if (refreshing || !hasPrevious) return;

        setRefreshing(true);

        try {
            console.log('🎵🎵🎵 loadPrevious');
            await NativeAlbumDetail.loadPrevious();
        } finally {
            setRefreshing(false);
        }
    };

    const handleLoadMore = async () => {
        console.log('🎵🎵🎵 handleLoadMore');
        if (isLoadingMore || !hasMore) return;

        setIsLoadingMore(true);
        try {
            console.log('🎵🎵🎵 loadMore');
            await NativeAlbumDetail.loadMore();
            // 这里可以根据实际需求设置 hasMore 的状态
            // 例如：setHasMore(response.hasMore);
        } catch (error) {
            console.error('加载更多失败:', error);
        } finally {

        }
    };

    const handleTrackPress = (track: TrackItem) => {
        NativeRNAudioPlayer.playWithMediaId(track.mediaId);
        navigation.navigate('PlayPage', { albumId: albumId.toString(), from: EntryPlayPageFrom.ALBUM_DETAIL })
    }

    const handleRetry = () => {
        fetchAlbumDetail();
    };

    const isLoggedIn = useMemo(() => userInfo.detailInfo?.isLogin, [userInfo.detailInfo?.isLogin]);

    const handleSubscribe = useCallback(() => {
        console.log("handleSubscribe")
        if (!isLoggedIn) {
            NativePage.start(`tingcar://open?msg_type=login`);
        } else {
            // 先乐观更新UI状态
            const newSubscribedState = !isSubscribed;
            setIsSubscribed(newSubscribedState);
            if (newSubscribedState) {
                NativeToast.showToast("订阅成功")
            } else {
                NativeToast.showToast("取消订阅成功")
            }

            // 调用原生方法
            // const subscribePromise = newSubscribedState
            //     ? NativeAccount.subscribe(safetyToString(albumId))
            //     : NativeAccount.unsubscribe(safetyToString(albumId));

            // 处理订阅结果
            // subscribePromise.then(() => {
            //     // 成功时更新 albumDetail
            //     if (albumDetail) {
            //         setAlbumDetail({
            //             ...albumDetail,
            //             is_subscribed: newSubscribedState
            //         });
            //     }
            // }).catch((error: any) => {
            //     // 失败时回滚状态
            //     console.error('订阅操作失败:', error);
            //     setIsSubscribed(!newSubscribedState);
            //     if (albumDetail) {
            //         setAlbumDetail({
            //             ...albumDetail,
            //             is_subscribed: !newSubscribedState
            //         });
            //     }
            // });

            // 处理订阅结果
            const func = newSubscribedState ? getSubscribe : getUnsubscribe
            func({ album_id: Number(albumId) }).then((res) => {
                // 成功时更新 albumDetail
                if (albumDetail) {
                    setAlbumDetail({
                        ...albumDetail,
                        is_subscribed: newSubscribedState
                    });
                }
            }).catch((error: any) => {
                // 失败时回滚状态
                console.error('订阅操作失败:', error);
                setIsSubscribed(!newSubscribedState);
                if (albumDetail) {
                    setAlbumDetail({
                        ...albumDetail,
                        is_subscribed: !newSubscribedState
                    });
                }
            });
        }
    }, [isLoggedIn, albumId, isSubscribed, albumDetail]);

    const handleFindSimilar = (() => {
        navigation.navigate('SimilarAlbumPage', { albumId: albumId.toString(), title: "相似专辑" })
    });

    const getPlayButtonText = () => {
        if (isCurrentAlbum) {
            if (isPlaying) {
                return '暂停播放';
            } else if (isPaused) {
                return '继续播放';
            }
        }
        if (historyMediaId) {
            return '继续播放'
        }
        return '开始播放';
    };

    const handlePlayPauseClick = () => {
        if (isCurrentAlbum) {
            if (isPlaying) {
                NativeRNAudioPlayer.pause();
            } else if (isPaused) {
                NativeRNAudioPlayer.play();
                navigation.navigate('PlayPage', { albumId: albumId.toString(), from: EntryPlayPageFrom.ALBUM_DETAIL })
            } else {
                NativeRNAudioPlayer.playWithAlbum(albumId.toString(), albumDetail?.play_source);
                navigation.navigate('PlayPage', { albumId: albumId.toString(), from: EntryPlayPageFrom.ALBUM_DETAIL })
            }
        } else {
            NativeRNAudioPlayer.playWithAlbum(albumId.toString(), albumDetail?.play_source);
            navigation.navigate('PlayPage', { albumId: albumId.toString(), from: EntryPlayPageFrom.ALBUM_DETAIL })
        }
    };

    const getPlayButtonContent = () => {
        return (
            <View style={styles.playButtonContent}>
                <IconFont iconName={
                    isPlaying && isCurrentAlbum
                        ? IconMap.icon_media_pause
                        : IconMap.icon_media_play
                }
                    style={styles.playIcon}
                />
                <Text style={styles.playButtonText}>{getPlayButtonText()}</Text>
            </View>
        );
    };

    const getSubscribeButtonContent = () => {
        return (
            <View style={styles.subscribeButtonContent}>
                {!isSubscribed && <IconFont iconName={IconMap.icon_playbar_subscribe}
                    style={[styles.subscribeIcon, { color: theme.titleColor }]} />}
                <Text style={[styles.subscribeButtonText, { color: theme.titleColor }]}>
                    {isSubscribed ? '已订阅' : '免费订阅'}
                </Text>
            </View>
        );
    };

    const getSimilarButtonContent = () => {
        return (
            <View style={styles.similarButtonContent}>
                <IconFont iconName={IconMap.icon_file_search} style={[styles.similarIcon, { color: theme.titleColor }]} />
            </View>
        );
    };

    const getCommentTag = () => {
        if (!albumDetail) return null;

        if (isDarkMode) {
            const imageUrl = albumDetail.extra_info.comment_tag?.dark_background_image;
            return imageUrl ? (
                <Image
                    source={{ uri: imageUrl }}
                    style={styles.commentTagImage}
                />
            ) : null;
        } else {
            const imageUrl = albumDetail.extra_info.comment_tag?.light_background_image;
            return imageUrl ? (
                <Image
                    source={{ uri: imageUrl }}
                    style={styles.commentTagImage}
                />
            ) : null;
        }
    }

    const StatItem = ({ label, value, extra }: { label: string; value: string | number; extra?: string }) => {
        return (
            <View style={styles.statItem}>
                <Text style={[styles.statsText, { color: theme.regularTextColor }, { marginBottom: 0 }]}>{label}</Text>
                <Text style={[styles.statsNumber, { color: theme.listColor }, { marginBottom: 0 }]}>{value}{extra}</Text>
            </View>
        );
    };

    const renderLandscapeStatsInfo = () => {
        if (!albumDetail) return null;

        return (
            <View
                style={[styles.statsLandscapeView, isLandscape ? styles.statsTextLandscape : styles.statsTextPortrait]}>
                {/* {getCommentTag()} */}
                {(albumDetail.play_count > 0) &&
                    <StatItem label="播放量" value={formatPlayCount(albumDetail.play_count)} />}
                {(albumDetail.subscribe_count > 0) &&
                    <StatItem label="订阅量" value={formatPlayCount(albumDetail.subscribe_count)} />}
                {(albumDetail.track_count > 0) &&
                    <StatItem label="连载集数" value={formatPlayCount(albumDetail.track_count)} extra={'集'} />}
            </View>
        );
    }

    const renderPortraitStatsInfo = () => {
        if (!albumDetail) return null;

        return (
            <View
                style={[styles.statsPortraitView, isLandscape ? styles.statsTextLandscape : styles.statsTextPortrait]}>
                {/* {getCommentTag()} */}
                {(albumDetail.play_count > 0) &&
                    <StatItem label="播放量" value={formatPlayCount(albumDetail.play_count)} />}
                {(albumDetail.subscribe_count > 0) &&
                    <StatItem label="订阅量" value={formatPlayCount(albumDetail.subscribe_count)} />}
                {(albumDetail.track_count > 0) &&
                    <StatItem label="连载集数" value={formatPlayCount(albumDetail.track_count)} extra={'集'} />}
            </View>
        );
    }

    const handleAnthologyClick = () => {
        console.log('点击了选集按钮:')
        NativeAlbumDetail.loadPage()
    }

    const handleOrderClick = () => {
        console.log('点击了排序按钮:')
        NativeAlbumDetail.togglePlayOrder()
    }

    const handleAuthorClick = () => {
        navigation.navigate('AnnouncerAlbumPage', {
            announcerId: String(albumDetail?.announcer?.id),
            title: albumDetail?.announcer?.nickname || ''
        })
    };

    const handleStickyStateChange = (sticky: boolean) => {
        setIsSticky(sticky);
    };

    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        const contentHeight = event.nativeEvent.contentSize.height;
        const scrollViewHeight = event.nativeEvent.layoutMeasurement.height;
        const scrollOffset = event.nativeEvent.contentOffset.y;

        // 是否滑动到底部
        const isEndReached = scrollOffset + scrollViewHeight >= contentHeight;
        // 内容高度是否大于列表高度
        const isContentFillPage = contentHeight >= scrollViewHeight;

        if (isContentFillPage && isEndReached) {
            // 已滑动scrollview底部，触发加载分页请求
            handleLoadMore()
        }
        // 处理 sticky header
        // 处理 sticky header
        const sticky = offsetY >= headerHeight;
        handleStickyStateChange(sticky);
    };

    const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        const contentHeight = event.nativeEvent.contentSize.height;
        const scrollViewHeight = event.nativeEvent.layoutMeasurement.height;
        const scrollOffset = event.nativeEvent.contentOffset.y;

        // 是否滑动到底部
        const isEndReached = scrollOffset + scrollViewHeight >= contentHeight;
        // 内容高度是否大于列表高度
        const isContentFillPage = contentHeight >= scrollViewHeight;

        if (isContentFillPage && isEndReached) {
            // 已滑动scrollview底部，触发加载分页请求
            handleLoadMore()
        }
        // 处理 sticky header
        // 处理 sticky header
        const sticky = offsetY >= headerHeight;
        handleStickyStateChange(sticky);
    };

    if (!albumDetail) {
        return null;
    }

    const LandscapeHeader = (
        <>
            <View style={styles.headerLandscape}><Header /></View>
            <View style={[styles.landscapeContainer, { backgroundColor: theme.album_detail_header_bg_color }]}>
                <View style={styles.leftContent}>
                    <View style={styles.imageStackContainer}>
                        <Image
                            style={styles.bottomImage}
                            source={img_album_cover}
                            resizeMode='contain'
                        />
                        <CoverImage
                            cover={albumDetail.img}
                            isDarkMode={isDarkMode}
                            tags={albumDetail.subscript_configs}
                            payType={albumDetail.pay_type}
                        />
                    </View>
                </View>
                <View style={styles.rightContent}>
                    <Text style={[styles.albumTitleLandscape, { color: theme.titleColor }]}
                        numberOfLines={1} ellipsizeMode={"tail"}>{albumDetail.title}</Text>
                    <TouchableOpacity
                        activeOpacity={1}
                        style={styles.authorContainerLandscape}
                        onPress={handleAuthorClick}>
                        <Image
                            source={{ uri: albumDetail.announcer?.avatar }}
                            style={styles.avatar}
                        />
                        <Text
                            style={[styles.authorName, { color: theme.textColor }]}>{albumDetail.announcer?.nickname}</Text>
                    </TouchableOpacity>
                    {renderLandscapeStatsInfo()}
                    <View style={styles.actionButtonsLandscape}>
                        <TouchableOpacity
                            activeOpacity={1}
                            style={[styles.playButton]}
                            onPress={handlePlayPauseClick}>
                            {getPlayButtonContent()}
                        </TouchableOpacity>
                        <TouchableOpacity
                            activeOpacity={1}
                            style={[styles.subscribeButton, { backgroundColor: theme.select_tab_btn_color }]}
                            onPress={handleSubscribe}>
                            {getSubscribeButtonContent()}
                        </TouchableOpacity>
                        {/* <TouchableOpacity
                            activeOpacity={1}
                            style={[styles.similarButton, { backgroundColor: theme.select_tab_btn_color }]}
                            onPress={handleFindSimilar}>
                            {getSimilarButtonContent()}
                        </TouchableOpacity> */}
                    </View>
                </View>
            </View>
        </>
    )

    const PortraitHeader = (
        <>
            <View style={styles.headerPortrait}><Header /></View>
            <View style={[styles.portraitContainer, { backgroundColor: theme.album_detail_header_bg_color }]}>
                <View style={styles.centerContent}>
                    <View style={styles.imageStackContainer}>
                        <Image
                            style={styles.bottomImage}
                            source={img_album_cover}
                            resizeMode='contain'
                        />
                        <CoverImage
                            cover={albumDetail.img}
                            isDarkMode={isDarkMode}
                            tags={albumDetail.subscript_configs}
                            payType={albumDetail.pay_type}
                        />
                    </View>
                </View>
                <View style={styles.infoContentPortrait}>
                    <Text style={[styles.albumTitlePortrait, { color: theme.titleColor }]}
                        numberOfLines={1}
                        ellipsizeMode={"tail"}>
                        {albumDetail.title}
                    </Text>
                    <TouchableOpacity
                        activeOpacity={1}
                        style={styles.authorContainerPortrait}
                        onPress={handleAuthorClick}>
                        <Image
                            source={{ uri: albumDetail.announcer?.avatar }}
                            style={styles.avatar}
                        />
                        <Text
                            style={[styles.authorName, { color: theme.textColor }]}>{albumDetail.announcer?.nickname}</Text>
                    </TouchableOpacity>
                    {renderPortraitStatsInfo()}
                    <View style={styles.actionButtonsPortrait}>
                        <TouchableOpacity
                            activeOpacity={1}
                            style={[styles.playButton]}
                            onPress={handlePlayPauseClick}>
                            {getPlayButtonContent()}
                        </TouchableOpacity>
                        <TouchableOpacity
                            activeOpacity={1}
                            style={[styles.subscribeButton, { backgroundColor: theme.select_tab_btn_color }]}
                            onPress={handleSubscribe}>
                            {getSubscribeButtonContent()}
                        </TouchableOpacity>
                        {/* <TouchableOpacity
                            activeOpacity={1}
                            style={[styles.similarButton, { backgroundColor: theme.select_tab_btn_color }]}
                            onPress={handleFindSimilar}>
                            {getSimilarButtonContent()}
                        </TouchableOpacity> */}
                    </View>
                </View>
            </View>
        </>)

    const TrackListControl = (
        <View
            style={[isLandscape ? styles.sortButtonsLandscapeContainer : styles.sortButtonsPortraitContainer, { backgroundColor: theme.album_detail_content_bg_color }]}>
            <TouchableOpacity
                activeOpacity={1}
                style={[styles.sortButton]}
                onPress={() => handleAnthologyClick()}>
                <IconFont iconName={IconMap.icon_selections}
                    style={[styles.sortButtonIcon, { color: theme.textColor }]} />
                <Text style={[styles.sortButtonText, { color: theme.textColor }]}>选集</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity
                activeOpacity={1}
                style={[styles.sortButton]}
                onPress={() => handleOrderClick()}>
                <IconFont
                    iconName={isInOrder ? IconMap.new_to_old : IconMap.old_to_new}
                    style={[styles.sortButtonIcon, { color: theme.textColor }]}
                />
                <Text style={[styles.sortButtonText, { color: theme.textColor }]}>
                    {isInOrder ? '从新到旧' : '从旧到新'}
                </Text>
            </TouchableOpacity>
        </View>
    )
    const TrackListContainer = (
        <>
            <View style={[styles.playListContainer, { backgroundColor: theme.album_detail_content_bg_color }]}>
                <TrackList
                    data={trackData?.items}
                    isCurrentPlaying={isCurrentAlbum}
                    isLandscape={isLandscape}
                    playingTrackId={playStatus.mediaInfo?.track_id}
                    onItemPress={handleTrackPress}
                    targetPosition={targetPosition}
                    hasPrevious={hasPrevious}
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    hasMore={hasMore}
                    onLoadMore={handleLoadMore}
                    isLoadingMore={isLoadingMore}
                    onScroll={handleScroll}
                />
            </View>
        </>
    )

    return (
        <View style={[styles.container, { backgroundColor: theme.album_detail_header_bg_color }]}>
            <StatusBarView />
            {/* <Animated.ScrollView
                ref={scrollViewRef}
                onScroll={Animated.event(
                    [
                        {
                            nativeEvent: { contentOffset: { y: scrollY.current } },
                        },
                    ],
                    {
                        useNativeDriver: true,
                        listener: handleScroll,
                    },
                )}
                onMomentumScrollEnd={handleScrollEnd}
                onScrollEndDrag={handleScrollEnd}
                scrollEventThrottle={16}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={['#999999']}
                        tintColor="#999999"
                    />
                }
                stickyHeaderIndices={[1, 2]} 
                > */}
            <DefaultLoading fetchStatus={fetchStatus} handleRetry={handleRetry} size={albumDetail == null ? 0 : 1}>
                <Animated.View
                    ref={headerRef}
                    onLayout={onHeaderLayout}>
                    {isLandscape ? LandscapeHeader : PortraitHeader}
                </Animated.View>
                {TrackListControl}
                {TrackListContainer}
            </DefaultLoading>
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
        paddingHorizontal: xmCarUIEle(32),
    },
    leftContent: {
        marginRight: xmCarUIEle(56),
    },
    rightContent: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    albumTitleLandscape: {
        fontSize: xmCarUIEle(40),
        textAlignVertical: 'center',
        paddingRight: xmCarUIEle(10),
        fontWeight: 'bold',
    },
    albumTitlePortrait: {
        fontSize: xmCarUIEle(40),
        textAlignVertical: 'center',
        width: '100%',
        textAlign: 'center',
        fontWeight: 'bold',
    },
    authorName: {
        fontSize: xmCarUIEle(24),
        textAlignVertical: 'center',
        lineHeight: xmCarUIShortFont(30),
    },
    statsText: {
        fontSize: xmCarUIEle(24),
        textAlignVertical: 'center',
        textAlign: 'center',
        marginEnd: xmCarUIEle(4),
        lineHeight: xmCarUIShortFont(30),
    },
    playButton: {
        height: xmCarUIEle(64),
        width: xmCarUIEle(240),
        borderRadius: xmCarUIEle(6),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: xmCarUIEle(32),
        backgroundColor: '#FF4444',
    },
    playButtonText: {
        color: '#FFFFFF',
        fontSize: xmCarUIEle(24),
        fontWeight: '600',
        lineHeight: xmCarUIShortFont(30),
    },
    subscribeButton: {
        height: xmCarUIEle(64),
        width: xmCarUIEle(240),
        borderRadius: xmCarUIEle(6),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: xmCarUIEle(32),
    },
    subscribeButtonText: {
        fontSize: xmCarUIEle(24),
        fontWeight: '500',
        lineHeight: xmCarUIShortFont(30),
    },
    authorContainerLandscape: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
    },
    authorContainerPortrait: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: xmCarUIEle(16),
        width: '100%',
    },
    avatar: {
        width: xmCarUIEle(40),
        height: xmCarUIEle(40),
        borderRadius: xmCarUIEle(40),
        marginRight: xmCarUIEle(8),
    },
    statsLandscapeView: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statsPortraitView: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: xmCarUIEle(16),
    },
    statsNumber: {
        color: '#131313',
        fontSize: xmCarUIEle(24),
        textAlignVertical: 'center',
        textAlign: 'center',
        lineHeight: xmCarUIShortFont(30),
    },
    playButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    playIcon: {
        marginRight: xmCarUIEle(16),
        color: '#FFFFFF',
        fontSize: xmCarUIShortFont(24)
    },
    statsTextLandscape: {
        textAlign: 'left',
        marginBottom: 0,
    },
    statsTextPortrait: {
        textAlign: 'center',
        marginBottom: xmCarUIEle(8),
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginEnd: xmCarUIEle(32),
    },
    actionButtonsLandscape: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionButtonsPortrait: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: xmCarUIEle(16),
        justifyContent: 'center',
    },
    portraitContainer: {
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        paddingBottom: xmCarUIEle(60),
    },
    landscapeContainer: {
        flexDirection: 'row',
        paddingHorizontal: xmCarUIEle(88),
        paddingTop: xmCarUIEle(20),
        paddingBottom: xmCarUIEle(56),
        backgroundColor: '#F6F7F8',
    },
    headerLandscape: {
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: 'transparent',
        marginBottom: xmCarUIEle(-1),
        paddingLeft: xmCarUIEle(32),
    },
    headerPortrait: {
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: 'transparent',
        marginBottom: xmCarUIEle(-1),
        paddingLeft: xmCarUIEle(32),
    },
    subscribeButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    subscribeIcon: {
        fontSize: xmCarUIShortFont(24),
        marginRight: xmCarUIEle(16),
        color: '#131313',
        lineHeight: xmCarUIShortFont(24),
    },
    subscribedButton: {
        backgroundColor: '#EAEDF0',
    },
    similarButton: {
        height: xmCarUIEle(64),
        width: xmCarUIEle(92),
        borderRadius: xmCarUIEle(6),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#EAEDF0',
    },
    similarButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: xmCarUIShortFont(30),
    },
    similarIcon: {
        fontSize: xmCarUIShortFont(28),
        color: '#131313',
        lineHeight: xmCarUIShortFont(28),
    },
    playListContainer: {
        flex: 1,
        backgroundColor: 'white',
    },
    sortButtonsPortraitContainer: {
        flexDirection: 'row',
        paddingStart: xmCarUIEle(72),
        paddingVertical: xmCarUIEle(48),
    },
    sortButtonsLandscapeContainer: {
        display: 'flex',
        flexDirection: 'row',
        paddingStart: xmCarUIEle(88),
        paddingVertical: xmCarUIEle(32),
    },
    sortButton: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
    },
    sortButtonActive: {
        backgroundColor: 'transparent',
    },
    sortButtonIcon: {
        fontSize: xmCarUIEle(28),
        marginRight: xmCarUIEle(8),
        color: '#333333',
    },
    sortButtonText: {
        fontSize: xmCarUIEle(24),
        fontWeight: '600',
        color: '#333333',
        lineHeight: xmCarUIShortFont(30),
    },
    sortButtonTextActive: {
        color: '#333333',
    },
    divider: {
        width: 1,
        height: xmCarUIEle(24),
        backgroundColor: '#EAEDF0',
        marginHorizontal: xmCarUIEle(16),
        alignSelf: 'center',
    },
    commentTagImage: {
        width: xmCarUIEle(146),
        height: xmCarUIEle(24),
        marginRight: xmCarUIEle(32),
        alignSelf: 'center',
    },
    imageStackContainer: {
        position: 'relative',
    },
    bottomImage: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        width: xmCarUIEle(340),
        height: xmCarUIEle(100),
        marginStart: xmCarUIEle(-50),
        marginBottom: xmCarUIEle(-40),
        zIndex: 1,
    },
    // loadingMoreContainer: {
    //     flexDirection: 'row',
    //     justifyContent: 'center',
    //     alignItems: 'center',
    //     paddingVertical: xmCarUIEle(16),
    // },
    // loadingMoreText: {
    //     fontSize: xmCarUIEle(24),
    //     color: '#999999',
    //     marginLeft: xmCarUIEle(8),
    // },
});

export default AlbumDetailPage;
