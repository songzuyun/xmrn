import React, { useEffect, useState, useRef, useCallback } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, FlatList, Dimensions, ActivityIndicator, ToastAndroid, NativeModules, ScrollView, Keyboard } from 'react-native'
import { xmCarUIEle } from '../../utils/bigScreen'
import { ThemeContext } from '../../context/themeContext'
import { useContext } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {
    requestHotWords,
    requestSuggestWords,
    requestSearchList,
    requestSearchAlbums,
    requestSearchTracks,
    requestSearchRadios,
    requestSearchUsers
} from '../../services/requestSearchList'
import { getSearchHotWords, getSearchSuggestWords, getSearchChosen, getSearchAlbums, getSearchTracks } from "../../services/api";
import BestMatchItem from './BestMatchItem'
import {
    HotWordItem,
    SuggestWordItem,
    UnifiedSearchItem,
    UnifiedSearchResponse,
    SearchListResponse,
    SearchTypeItem,
    AlbumV2,
    TrackV2,
    Radio,
    LiveModel,
    AlbumAnchorModuleItem,
    CommonItem,
    FlatListItem,
    SectionHeader,
    BestMatchItemType,
    SearchTab
} from '../../types/searchTypes'
import CoverImage from '../CoverImage'
import { formatPlayCount } from '../../utils'
import { playTrack, navigateToPlayPage, playRadio } from '../../utils/player'
import GlobalText from '../../components/GlobalText'
import useRNImage from '../../hooks/useRNImage'
import { PageType } from '../../types/pageType'
import { BetterImage, FastImage } from '@xmly/rn-components'

import album_icon_play from '../../appImages/album_icon_play'
import album_icon_pause from '../../appImages/album_icon_pause'
import PlayStatusContext, { PlaybackState } from '../../context/playStatusContext'
import StatusBarView from '../StatusBarView'
import { RootNavigationProps } from '../../routes/type'
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer'
import NativePage from '../../specs/NativePage'
import { SearchPageNavigationProp } from '../../routes/type'
import { EmptyContentView, NetworkErrorView } from '../DefaultLoading'
import { EntryPlayPageFrom } from '../../utils/traceUtil'

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window')

// 历史搜索相关常量
const HISTORY_SEARCH_KEY = 'history_search_list'
const MAX_HISTORY_COUNT = 20

// 历史搜索管理对象
const HistorySearchManager = {
    // 保存历史搜索
    saveHistory: async (keyword: string): Promise<string[]> => {
        if (!keyword.trim()) return [];
        try {
            const historyStr = await AsyncStorage.getItem(HISTORY_SEARCH_KEY);
            let historyArr: string[] = historyStr ? JSON.parse(historyStr) : [];

            // 如果关键词已存在，先删除
            historyArr = historyArr.filter(item => item !== keyword);

            // 新关键词添加到开头
            historyArr.unshift(keyword);

            // 限制最大数量
            if (historyArr.length > MAX_HISTORY_COUNT) {
                historyArr = historyArr.slice(0, MAX_HISTORY_COUNT);
            }

            await AsyncStorage.setItem(HISTORY_SEARCH_KEY, JSON.stringify(historyArr));
            return historyArr;
        } catch (error) {
            console.error('保存历史搜索失败:', error);
            return [];
        }
    },

    // 加载历史搜索
    loadHistory: async (): Promise<string[]> => {
        try {
            const historyStr = await AsyncStorage.getItem(HISTORY_SEARCH_KEY);
            return historyStr ? JSON.parse(historyStr) : [];
        } catch (error) {
            console.error('加载历史搜索失败:', error);
            return [];
        }
    },

    // 清除历史搜索
    clearHistory: async (): Promise<boolean> => {
        try {
            await AsyncStorage.removeItem(HISTORY_SEARCH_KEY);
            return true;
        } catch (error) {
            console.error('清除历史搜索失败:', error);
            return false;
        }
    }
};

// 根据type获取标题
const getLabelByType = (type: string, defaultTitle: string | null): string => {
    if (defaultTitle && defaultTitle.length > 0) {
        console.log('defaultTitle:', defaultTitle)
        return defaultTitle;
    }
    switch (type) {
        case 'album': // AlbumV2
            return '专辑';
        case 'track':// TrackV2
            return '声音';
        case 'recommendLive': // Radio
            return '推荐广播';
        case 'live': // Radio 
            return '广播';
        case 'liveroom': // LiveModel 
            return '直播房';
        case 'hotLiveRoom':// LiveModel 
            return '直播间';
        case 'categoryAlbum': // AlbumV2
            return '推荐专辑';
        case 'serialAlbum': // AlbumV2
            return '系列专辑';
        case 'recommendAlbum': // AlbumV2
            return '推荐专辑';


        case 'user': // AlbumAnchorModuleItem
            return '主播';
        case 'recommendAnchor':// AlbumAnchorModuleItem
            return '推荐主播流';
        case 'categoryAnchor': // AlbumAnchorModuleItem
            return '热门主播流';
        case 'hotAnchor':// AlbumAnchorModuleItem
            return '热门主播流';
        case 'albumAnchorExpand': // AlbumAnchorModuleItem
            return '主播流';

        default:
            return '';
    }
}

const getTitleByType = (type: string, item: UnifiedSearchItem): String => {
    switch (type) {
        case 'album':
        case 'track':
        case 'live':
        case 'liveroom':
        case 'categoryAlbum':
        case 'serialAlbum':
        case 'recommendAlbum':
            return item.title;
        case 'user':
        case 'recommendAnchor':
        case 'categoryAnchor':
        case 'hotAnchor':
        case 'albumAnchorExpand':
            let data = item as AlbumAnchorModuleItem
            return data.nickname;
        case 'hotLiveRoom':
            let liveModel = item as LiveModel
            return liveModel.nickname || '';

        case 'recommendLive':
            let radio = item as Radio
            return radio.name || '';
        default:
            return '';
    }
}

const getImageUrlByType = (item: SearchTypeItem, lastItem: UnifiedSearchItem): String | undefined => {
    let imageUrl: String | undefined;
    switch (item.type) {
        case 'album':
        case 'categoryAlbum':
        case 'serialAlbum':
        case 'recommendAlbum':
            let albumItems = lastItem as AlbumV2
            if (albumItems) {
                imageUrl = albumItems.cover?.large.url;
            }
            break;
        case 'liveroom':
        case 'hotLiveRoom':
            let liveItems = lastItem as LiveModel
            if (liveItems) {
                imageUrl = liveItems?.cover_large;
            }
            break;
        case 'track':
            let trackItems = lastItem as TrackV2
            if (trackItems) {
                imageUrl = trackItems?.image?.url;
            }
            break;
        case 'user':
        case 'recommendAnchor':
        case 'categoryAnchor':
        case 'hotAnchor':
        case 'albumAnchorExpand':
            let userItems = lastItem as AlbumAnchorModuleItem
            if (userItems) {
                imageUrl = userItems.small_pic ? userItems.small_pic : userItems.smallPic;
            }
            break;
        case 'live':
        case 'recommendLive':
            let radioItems = lastItem as Radio
            if (radioItems) {
                imageUrl = radioItems.large_cover_url
            }
            break;
        default:
            imageUrl = undefined;
    }
    return imageUrl;
}

// interface SearchPageProps {
//     showTwoColumns?: boolean;  // 是否显示两列
//     defaultKeyword?: string;   // 默认搜索文
//     showHistory?: boolean; // 是否显示历史搜索
//     showRecommend?: boolean; // 是否显示推荐搜索
//     isRadio?: boolean; // 是否是电台搜索
// }

// 判断是否为专辑相关类型
const isAlumnType = (type: string): boolean => {
    return type == 'album' || type == 'categoryAlbum' || type == 'serialAlbum' || type == 'recommendAlbum';
};

// 判断是否为主播相关类型
const isAnchorType = (type: string): boolean => {
    return type === 'user' || type === 'hotAnchor' || type === 'categoryAnchor';
};

// 搜索页面组件
const SearchPage: React.FC<SearchPageNavigationProp> = ({ route, navigation }) => {
    const { showTwoColumns = false, defaultKeyword, showHistory = true, showRecommend = true, isRadio = false } = route.params || {};
    const theme = useContext(ThemeContext)

    const {
        icon_back: backIcon,
        icon_search: searchIcon,
        icon_close_circle_small: closeIcon,
        icon_play_small: playIcon,
        icon_fans: fansIcon,
        icon_delete: deleteIcon,
        default_none_content: emptyImage,
        default_none_wifi: wifiImage,
        default_album_cover: defaultSource
    } = useRNImage()

    const [isLandscape, setIsLandscape] = useState(false);

    useEffect(() => {
        let isMounted = true;
        const { width, height } = Dimensions.get('window');
        const isLandscapeMode = width > height;

        if (isMounted) {
            setIsLandscape(isLandscapeMode);
        }

        const handleOrientationChange = ({ window }: { window: { width: number; height: number } }) => {
            if (isMounted) {
                const newIsLandscape = window.width > window.height;
                setIsLandscape(newIsLandscape);
            }
        };

        const subscription = Dimensions.addEventListener('change', handleOrientationChange);

        return () => {
            isMounted = false;
            subscription.remove();
        };
    }, []);

    useEffect(() => {
        // 根据屏幕方向设置页面类型
        if (isLandscape) {
            NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        } else {
            NativePage.setPageType(PageType.PAGE_TYPE_PLAYER);
        }
        console.log('屏幕方向变化:', isLandscape);
        return () => {
            NativePage.setPageType(PageType.PAGE_TYPE_HOME);
        };
    }, [isLandscape]);

    // 从路由参数中获取值
    const finalDefaultKeyword = defaultKeyword
    const finalShowTwoColumns = showTwoColumns

    // 搜索输入框内容
    const [searchText, setSearchText] = useState(finalDefaultKeyword || '')
    // 搜索建议（联想词）列表
    const [searchResults, setSearchResults] = useState<UnifiedSearchItem[]>([])
    // 是否处于tab模式（显示tab和tab下的内容）
    const [showTabs, setShowTabs] = useState(false)
    // 推荐搜索词数据
    const [recommendData, setRecommendData] = useState<HotWordItem[]>([])
    // 当前选中的tab名称
    const [selectedTab, setSelectedTab] = useState(isRadio ? SearchTab.RADIO : SearchTab.FEATURED)
    // tab下的正式搜索结果数据
    const [searchListData, setSearchListData] = useState<UnifiedSearchItem[]>([])
    // 精选tab下的分组数据（带header）
    const [featuredList, setFeaturedList] = useState<FlatListItem[]>([])
    // 是否显示加载中
    const [isLoading, setIsLoading] = useState(false)
    // 输入框ref
    const inputRef = useRef<TextInput>(null)
    // 用于取消网络请求的控制器
    const abortControllerRef = useRef<AbortController | null>(null)
    // 输入框是否聚焦
    const [isInputFocused, setIsInputFocused] = useState(false)
    // 历史搜索数据
    const [historySearchList, setHistorySearchList] = useState<string[]>([])
    // 分页相关状态
    const [currentPage, setCurrentPage] = useState(1)
    const [hasMore, setHasMore] = useState(true)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const PAGE_SIZE = 20
    // 添加tab数据缓存
    const [tabDataCache, setTabDataCache] = useState<{
        [key: string]: {
            data: any[]; // 使用any[]来避免类型冲突
            currentPage: number;
            hasMore: boolean;
            totalPages: number;
            keyword: string; // 添加关键词，用于判断是否需要重新请求
        }
    }>({});
    // 添加一个state来标记是否是网络错误
    const [isNetworkError, setIsNetworkError] = useState(false);

    // 计算搜索框宽度
    const searchBarWidth = finalShowTwoColumns
        ? SCREEN_WIDTH - xmCarUIEle(56) * 2  // 两列布局：屏幕宽度减去两边边距
        : xmCarUIEle(640);  // 一列布局：固定640

    const playStatus = useContext(PlayStatusContext)

    // 计算是否是当前播放的曲目或专辑
    const isCurrentMedia = (playerId: string) => {
        return playStatus.mediaInfo?.album_id === playerId.toString() ||
            playStatus.mediaInfo?.track_id === playerId.toString()
    }
    // 加载历史搜索数据
    useEffect(() => {
        const loadHistoryData = async () => {
            const historyData = await HistorySearchManager.loadHistory();
            setHistorySearchList(historyData);
        };
        loadHistoryData();
    }, []);

    // 获取推荐搜索词数据
    useEffect(() => {
        const fetchRecommendData = async () => {
            try {
                // const response = await requestHotWords()
                // console.log('获取推荐搜索原始响应:', response)
                const responseData = await getSearchHotWords({ top: 20 })
                // console.log('-------responseData',responseData)

                // 确保 response 是对象类型
                // const responseData = typeof response === 'string' ? JSON.parse(response) : response
                // console.log('解析后的响应数据:', responseData, typeof responseData)

                if (responseData && responseData.data) {
                    setRecommendData(responseData.data)
                } else {
                    console.error('响应数据格式不正确:', responseData)
                }
            } catch (error) {
                console.error('获取推荐搜索失败:', error)
            }
        }
        fetchRecommendData()
    }, [])

    // 处理输入框内容变化，获取联想词
    const handleSearchChange = async (text: string) => {
        setSearchText(text);
        setShowTabs(false); // 输入内容时，先关闭tab模式

        // 清空所有缓存数据
        setTabDataCache({});
        setFeaturedList([]);
        setCurrentPage(1);
        setHasMore(true);

        if (text.trim()) {
            try {
                // const response = await requestSuggestWords(text);
                // const responseData = typeof response === 'string' ? JSON.parse(response) : response;
                const responseData = await getSearchSuggestWords({ q: text })
                // console.log('------responseData', responseData);
                if (responseData && responseData.data && responseData.data.search_words) {
                    setSearchResults(responseData.data.search_words.map((item: SuggestWordItem) => ({
                        id: item.id,
                        title: item.search_word,
                        play_count: 0
                    })));
                } else {
                    setSearchResults([]);
                }
            } catch (error) {
                setSearchResults([]);
            }
        } else {
            setSearchResults([]);
        }
    };

    // 如果有默认搜索文本，自动触发搜索
    useEffect(() => {
        if (finalDefaultKeyword) {
            handleSuggestItemClick(finalDefaultKeyword);
        }
    }, [finalDefaultKeyword]);

    // 更新缓存的辅助函数
    const updateTabCache = (tab: string, data: any[], page: number, hasMore: boolean, totalPages: number, keyword: string) => {
        setTabDataCache(prev => {
            // 如果是加载更多，需要确保不重复添加数据
            if (page > 1) {
                const existingData = prev[tab]?.data || [];
                const existingIds = new Set(existingData.map(item => item.id));
                const newItems = data.filter(item => !existingIds.has(item.id));
                const mergedData = [...existingData, ...newItems];
                return {
                    ...prev,
                    [tab]: {
                        data: mergedData,
                        currentPage: page,
                        hasMore,
                        totalPages,
                        keyword
                    }
                };
            }
            // 如果是第一页，直接替换数据
            return {
                ...prev,
                [tab]: {
                    data,
                    currentPage: page,
                    hasMore,
                    totalPages,
                    keyword
                }
            };
        });
    };

    // 使用useCallback优化tab切换处理函数
    const handleTabChange = useCallback((tab: SearchTab) => {
        console.log('切换到tab:', tab)
        setSelectedTab(tab)

        // 检查缓存中是否已有数据，且关键词相同
        const cachedData = tabDataCache[tab];
        if (cachedData && cachedData.keyword === searchText) {
            console.log('使用缓存数据:', tab)
            if (tab === SearchTab.FEATURED) {
                setFeaturedList(cachedData.data as FlatListItem[])
            } else {
                setSearchListData(cachedData.data as UnifiedSearchItem[])
            }
            setCurrentPage(cachedData.currentPage)
            setHasMore(cachedData.hasMore)
            return;
        }

        // 如果没有缓存数据或关键词不同，则发起请求
        setCurrentPage(1)
        setHasMore(true)
        if (searchText) {
            // 先清空当前数据，避免显示旧数据
            if (tab === SearchTab.FEATURED) {
                setFeaturedList([])
            } else {
                setSearchListData([])
            }
            // 使用requestAnimationFrame延迟执行搜索请求
            requestAnimationFrame(() => {
                fetchSearchData(searchText, tab)
            })
        }
    }, [searchText, tabDataCache]);

    // 使用React.memo优化Tab组件
    const Tab = React.memo(({ tab, isSelected, onPress }: { tab: SearchTab, isSelected: boolean, onPress: () => void }) => (
        <TouchableOpacity
            style={[
                styles.tab,
                isSelected && styles.selectedTab
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <Text style={[
                styles.tabText,
                {
                    color: isSelected ? theme.search_tab_selected_color : theme.search_tab_unselected_color,
                    fontSize: xmCarUIEle(32),
                    fontWeight: isSelected ? 'bold' : 'normal'
                }
            ]}>
                {tab}
            </Text>
        </TouchableOpacity>
    ));

    // 渲染类型tab
    const renderTabs = () => {
        let tabs = []
        if (isRadio) {
            tabs = [SearchTab.RADIO]
        } else {
            // tabs = [SearchTab.FEATURED, SearchTab.ALBUM, SearchTab.TRACK, SearchTab.RADIO, SearchTab.ANCHOR]
            tabs = [SearchTab.FEATURED, SearchTab.ALBUM, SearchTab.TRACK]
        }
        return (
            <View style={styles.tabContainer}>
                {tabs.map((tab) => (
                    <Tab
                        key={tab}
                        tab={tab}
                        isSelected={selectedTab === tab}
                        onPress={() => handleTabChange(tab)}
                    />
                ))}
            </View>
        );
    };

    // 发起正式搜索（tab模式下），根据tab类型请求不同接口
    const fetchSearchData = async (keyword: string, currentTab?: SearchTab, page: number = 1, isLoadMore: boolean = false) => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
        }

        abortControllerRef.current = new AbortController()

        if (!isLoadMore) {
            setIsLoading(true)
            setIsNetworkError(false) // 重置网络错误状态
        } else {
            setIsLoadingMore(true)
        }

        try {
            let unifiedResults: UnifiedSearchItem[] = [];
            const tabToUse = currentTab || selectedTab;
            let totalPages = 1;

            console.log('搜索请求:', { keyword, tab: tabToUse, page })

            switch (tabToUse) {
                case SearchTab.FEATURED: {
                    const result = await handleFeaturedSearch(keyword, 1)
                    // console.log("精选搜索结果数量:", result)
                    setFeaturedList(result)
                    updateTabCache(tabToUse, result, 1, false, 1, keyword)
                    return;
                }
                case SearchTab.ALBUM: {
                    // const response = await requestSearchAlbums(keyword, page, PAGE_SIZE);
                    // // console.log('专辑搜索初始数据:', response)
                    // const albumsResponse1 = typeof response === 'string' ? JSON.parse(response) as UnifiedSearchResponse : response as UnifiedSearchResponse;
                    // console.log('-------albumsResponse1', albumsResponse1);
                    const albumsResponse = await getSearchAlbums({ q: keyword, page, limit: PAGE_SIZE })
                    console.log('-----albumsResponse', albumsResponse);
                    unifiedResults = albumsResponse.data.albums.map((item: AlbumV2) => ({
                        ...item,
                        title: item.title || '',
                        playCount: (item.play_count || 0).toString(),
                        image: {
                            url: item.img || ''
                        }
                    }));
                    totalPages = albumsResponse.data.total_page;
                    break;
                }
                case SearchTab.TRACK: {
                    // const response = await requestSearchTracks(keyword, page, PAGE_SIZE);
                    // // console.log('声音搜索初始数据:', response)
                    // const tracksResponse1 = typeof response === 'string' ? JSON.parse(response) as UnifiedSearchResponse : response as UnifiedSearchResponse;
                    // console.log('-----tracksResponse1', tracksResponse1);

                    const tracksResponse = await getSearchTracks({ q: keyword, page, limit: PAGE_SIZE })
                    console.log('-----tracksResponse', tracksResponse);

                    unifiedResults = tracksResponse.data.tracks.map((item: TrackV2) => ({
                        ...item,
                        title: item.title || '',
                        playCount: (item.play_count || 0).toString(),
                        image: {
                            url: item?.album_img || ''
                        }
                    }));
                    totalPages = tracksResponse.data.total_page;
                    break;
                }
                case SearchTab.RADIO: {
                    const response = await requestSearchRadios(keyword, page, PAGE_SIZE);
                    // console.log('广播搜索初始数据:', response)
                    const radiosResponse = typeof response === 'string' ? JSON.parse(response) as UnifiedSearchResponse : response as UnifiedSearchResponse;
                    unifiedResults = radiosResponse.items.map((item: Radio) => ({
                        ...item,
                        title: item.name || '',
                        intro: (item as Radio).playing_program_name || null,
                        playCount: (item.play_count || 0).toString(),
                        image: {
                            url: item.large_cover_url || ''
                        }
                    }));
                    totalPages = radiosResponse.pages;
                    break;
                }
                case SearchTab.ANCHOR: {
                    const response = await requestSearchUsers(keyword, page, PAGE_SIZE);
                    // console.log('主播搜索初始数据:', response)
                    const usersResponse = typeof response === 'string' ? JSON.parse(response) as UnifiedSearchResponse : response as UnifiedSearchResponse;
                    const userItems = usersResponse.items as AlbumAnchorModuleItem[];
                    unifiedResults = userItems.map((item: AlbumAnchorModuleItem) => ({
                        id: item.uid,
                        title: item.nickname || '',
                        play_count: item.followers_counts || 0,
                        playCount: (item.followers_counts || 0).toString(),
                        image: {
                            url: item.small_pic || ''
                        },
                        nickname: item.nickname,
                        person_describe: item.person_describe,
                        anchor_grade: item.anchor_grade,
                        tracks_counts: item.tracks_counts,
                        followers_counts: item.followers_counts,
                        small_pic: item.small_pic
                    }));
                    totalPages = usersResponse.pages;
                    break;
                }
            }

            // console.log('搜索结果数量:', unifiedResults.length)

            // 更新分页状态
            const hasMoreData = page < totalPages;
            setHasMore(hasMoreData)

            // 更新数据和缓存
            if (isLoadMore) {
                const cachedData = tabDataCache[tabToUse] || { data: [], currentPage: 1, hasMore: true, totalPages: 1, keyword }
                // 过滤掉重复的数据
                const existingIds = new Set(cachedData.data.map(item => item.id));
                const newItems = unifiedResults.filter(item => !existingIds.has(item.id));
                const newData = [...cachedData.data, ...newItems];
                setSearchListData(newData)
                updateTabCache(tabToUse, newData, page, hasMoreData, totalPages, keyword)
            } else {
                setSearchListData(unifiedResults)
                updateTabCache(tabToUse, unifiedResults, page, hasMoreData, totalPages, keyword)
            }
        } catch (error: unknown) {
            if (error instanceof Error && error.name === 'AbortError') {
                console.log('请求被取消')
            } else {
                console.error('搜索失败:', error)
                if (!isLoadMore) {
                    setSearchListData([])
                    // 清除缓存
                    setTabDataCache(prev => {
                        const newCache = { ...prev }
                        delete newCache[selectedTab]
                        return newCache
                    })
                }
                // 设置网络错误状态
                setIsNetworkError(true)
                // 根据是否在tab页显示不同的错误提示
                if (!showTabs) {
                    ToastAndroid.show('网络异常', ToastAndroid.SHORT)
                }
            }
        } finally {
            setIsLoading(false)
            setIsLoadingMore(false)
            abortControllerRef.current = null
        }
    }

    // 处理搜索建议/历史/推荐点击
    const handleSuggestItemClick = async (title: string) => {
        console.log('点击搜索结果项:', title);
        Keyboard.dismiss();
        const tab = isRadio ? SearchTab.RADIO : SearchTab.FEATURED;
        setSearchText(title);
        setShowTabs(true);
        setSelectedTab(tab);
        setSearchResults([]); // 清空搜索结果列表数据

        // 保存到历史搜索
        const updatedHistory = await HistorySearchManager.saveHistory(title);
        setHistorySearchList(updatedHistory);

        // 重置分页状态和缓存
        setCurrentPage(1)
        setHasMore(true)
        setTabDataCache({}) // 清空缓存，因为搜索关键词改变了

        await fetchSearchData(title, tab, 1, false)
    };

    // 精选tab专用搜索，组装分组数据（带header）
    const handleFeaturedSearch = async (keyword: string, page: number = 1): Promise<FlatListItem[]> => {
        // console.log('开始精选搜索:', keyword, '页码:', page)

        const listResponse = await requestSearchList(keyword);
        // console.log('精选搜索初始数据:', listResponse)

        // const response1 = typeof listResponse === 'string' ? JSON.parse(listResponse) as SearchListResponse : listResponse as SearchListResponse;
        // console.log('精选搜索解析后数据:', response1)

        let unifiedResults: FlatListItem[] = [];

        // if (response.module_list && response.module_list.length > 0) {
        //     response.module_list.forEach((module, moduleIndex) => {
        //         if (module.data && module.data.length > 0) {
        //             let sectionType = module.data[0].type
        //             let sectionTitle = getLabelByType(module.data[0].type, module.data[0].title);
        //             const filteredData = module.data.filter((item) => {
        //                 // if (isAnchorType(item.type) || item.type == 'track' || isAlumnType(item.type)) {
        //                 if (item.type == 'track' || isAlumnType(item.type)) {
        //                     return true
        //                 }
        //                 return false
        //             })
        //             if (filteredData.length > 0) {
        //                 unifiedResults.push({
        //                     type: 'header',
        //                     title: sectionTitle
        //                 } as SectionHeader);
        //                 // console.log('精选unifiedResults0:', sectionTitle, filteredData.length)
        //             }

        //             filteredData.forEach((dataItem, dataIndex) => {
        //                 if (dataItem.title != sectionTitle && sectionType != dataItem.type) {
        //                     sectionTitle = getLabelByType(dataItem.type, dataItem.title);
        //                     sectionType = dataItem.type
        //                     unifiedResults.push({
        //                         type: 'header',
        //                         title: sectionTitle
        //                     } as SectionHeader);
        //                     // console.log('精选unifiedResults1:', sectionTitle, filteredData.length)
        //                 }

        //                 if (moduleIndex == 0) { // 最佳匹配
        //                     let lastItem = dataItem.items[0]
        //                     const items = dataItem.items.map(item => {
        //                         var itemId = item.id
        //                         if ('uid' in item) {
        //                             itemId = (item as AlbumAnchorModuleItem).uid
        //                         }
        //                         var isUser = isAnchorType(dataItem.type)
        //                         return {
        //                             type: 'bestMatch',
        //                             searchType: dataItem.type,
        //                             id: itemId,
        //                             title: getTitleByType(dataItem.type, item),
        //                             imageUrl: getImageUrlByType(dataItem, item),
        //                             intro: lastItem.intro,
        //                             play_count: isUser ? (lastItem as AlbumAnchorModuleItem).followers_counts || 0 : lastItem.play_count || 0,
        //                             playCount: (lastItem.play_count || 0).toString(),
        //                             album_id: dataItem.type == 'track' ? (lastItem as TrackV2).album_id : null,
        //                             play_source: dataItem.type == 'track' ? (lastItem as TrackV2).play_source : null,
        //                             subscript_configs: lastItem.subscript_configs
        //                         } as BestMatchItemType;
        //                     }).filter((item): item is BestMatchItemType => !!item);
        //                     unifiedResults = unifiedResults.concat(items);
        //                 } else {
        //                     if (dataItem.items && dataItem.items.length > 0) {
        //                         const items = dataItem.items.map(item => {
        //                             var itemId = item.id
        //                             if ('uid' in item) {
        //                                 itemId = (item as AlbumAnchorModuleItem).uid
        //                             }
        //                             var isUser = isAnchorType(dataItem.type)
        //                             return {
        //                                 type: 'Common',
        //                                 searchType: dataItem.type,
        //                                 id: itemId,
        //                                 title: getTitleByType(dataItem.type, item),
        //                                 imageUrl: getImageUrlByType(dataItem, item),
        //                                 intro: item.intro ?? null,
        //                                 play_count: isUser ? (item as AlbumAnchorModuleItem).followers_counts || 0 : item.play_count || 0,
        //                                 playCount: (item.play_count || 0).toString(),
        //                                 album_id: dataItem.type == 'track' ? (item as TrackV2).album_id : null,
        //                                 play_source: dataItem.type == 'track' ? (item as TrackV2).play_source : null,
        //                                 isUser: isUser,
        //                                 subscript_configs: item.subscript_configs
        //                             } as CommonItem;
        //                         }).filter((item): item is CommonItem => !!item);
        //                         unifiedResults = unifiedResults.concat(items);
        //                     }
        //                 }
        //             })
        //         }
        //     });
        //     // console.log('精选:', unifiedResults)
        // }


        const response = await getSearchChosen({ q: keyword, page: 1, limit: 100 })
        console.log('-------response', response);

        const { best_album, albums, more_albums, recommend_albums, tracks } = response?.data || {}

        if (best_album && best_album.id) {
            unifiedResults.push({
                "type": "header",
                "title": "最佳匹配"
            })
            unifiedResults.push({ ...best_album, type: 'bestMatch' })
        }
        if (albums && albums.length > 0) {
            unifiedResults.push({
                "type": "header",
                "title": "专辑"
            })
            const format_albums = albums.map((item: object) => ({ ...item, type: 'Common' }))
            unifiedResults = unifiedResults.concat(format_albums);
        }
        if (recommend_albums && recommend_albums.length > 0) {
            unifiedResults.push({
                "type": "header",
                "title": "推荐专辑"
            })
            const format_recommend_albums = recommend_albums.map((item: object) => ({ ...item, type: 'Common' }))
            unifiedResults = unifiedResults.concat(format_recommend_albums);
        }
        if (tracks && tracks.length > 0) {
            unifiedResults.push({
                "type": "header",
                "title": "声音"
            })
            const format_tracks = tracks.map((item: any) => ({ ...item, type: 'Common', img: item?.album_img }))
            unifiedResults = unifiedResults.concat(format_tracks);
        }

        // console.log('------unifiedResults', unifiedResults);

        // 更新分页状态
        if (unifiedResults.length < PAGE_SIZE) {
            setHasMore(false)
        } else {
            setHasMore(true)
        }

        // console.log('精选搜索完成，结果数量:', unifiedResults.length)
        return unifiedResults;
    };
    const navigateToAlbumDetail = (item: { title: string; id: string | number }) => {
        navigation.navigate('AlbumDetailPage', {
            title: item.title,
            albumId: Number(item.id),
        });
    };

    const navigateToUserList = (item: { title: string; id: string | number }) => {
        navigation.navigate('AnnouncerAlbumPage', {
            announcerId: item?.id.toString(),
            title: item.title
        })
    };
    // 处理搜索结果项点击
    const handleSearchItemClick = async (item: CommonItem | BestMatchItemType) => {
        console.log('handlePress handleSearchItemClick = ' + JSON.stringify(item))
        switch (item.searchType) {
            default:
                if (isAnchorType(item.searchType)) {
                    navigateToUserList(item);
                } else {
                    navigateToAlbumDetail(item);
                }
                break;
            case 'track':
                if (item && item.album_id) {
                    playTrack(item.id, item.album_id, item.play_source || null)
                    navigateToPlayPage(navigation, item.album_id, EntryPlayPageFrom.SEARCH)
                }
                break;
        }
    };

    // 处理搜索结果项点击
    const handleCommonSearchItemClick = async (item: UnifiedSearchItem, tab: SearchTab) => {
        console.log('handlePress handleCommonSearchItemClick:', tab)
        switch (tab) {
            default:
                navigateToAlbumDetail(item);
                break;
            case SearchTab.TRACK:
                const track = item as TrackV2
                if (track && track.album_id) {
                    playTrack(item.id, track.album_id, track.play_source || null)
                    navigateToPlayPage(navigation, track.album_id, EntryPlayPageFrom.SEARCH)
                }
                break;
            case SearchTab.ANCHOR:
                navigateToUserList(item);
                break;
            case SearchTab.RADIO:
                playRadio(navigation, item.id)
                break;
        }
    };

    // 处理加载更多
    const handleLoadMore = async () => {
        if (!hasMore || isLoadingMore) return

        const nextPage = currentPage + 1
        setCurrentPage(nextPage)

        if (selectedTab === SearchTab.FEATURED) {
            return; // 精选tab不加载更多
        } else {
            await fetchSearchData(searchText, selectedTab, nextPage, true)
        }
    }

    // 渲染加载状态
    const renderLoading = () => {
        return (
            <View style={styles.emptyContainer}>
                <ActivityIndicator size="large" color={theme.search_suggestions_text_color} />
                <Text style={[styles.emptyText, { color: theme.search_empty_text_color }]}>
                    加载中...
                </Text>
            </View>
        )
    }

    // 清除历史搜索
    const handleClearHistory = async () => {
        const success = await HistorySearchManager.clearHistory();
        if (success) {
            setHistorySearchList([]);
        }
    };

    // 渲染搜索输入框
    const renderSearchInput = () => {
        return (
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <Image
                        source={backIcon}
                        style={[styles.backIcon, { tintColor: theme.search_icon_color }]}
                    />
                </TouchableOpacity>
                <View style={styles.searchBarContainer}>
                    <View style={[styles.searchBar, { width: searchBarWidth, backgroundColor: theme.search_bar_bg_color }]}>
                        <Image
                            source={searchIcon}
                            style={[styles.searchIcon, { tintColor: theme.search_icon_color }]}
                        />
                        <TextInput
                            ref={inputRef}
                            placeholder="请输入关键词搜索"
                            placeholderTextColor={theme.search_placeholder_color}
                            style={[styles.input, { color: theme.search_input_text_color }]}
                            value={searchText}
                            onFocus={() => setIsInputFocused(true)}
                            onBlur={() => setIsInputFocused(false)}
                            onChangeText={handleSearchChange}
                            onSubmitEditing={() => handleSuggestItemClick(searchText)}
                        />
                        <TouchableOpacity
                            onPress={() => {
                                handleSearchChange('')
                            }}
                            style={styles.clearButton}
                        >
                            <Image
                                source={closeIcon}
                                style={[styles.clearIcon, { tintColor: theme.search_clear_icon_color }]}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    // 渲染搜索建议弹框
    const renderSearchSuggestions = () => {
        if (!isInputFocused || searchText.length === 0 || searchResults.length === 0) {
            return null;
        }

        const renderSeparator = () => (
            <View style={[styles.separatorLine, { backgroundColor: theme.search_suggestions_separator_color }]} />
        );

        return (
            <View style={[styles.suggestionsContainer, { width: searchBarWidth, backgroundColor: theme.search_suggestions_bg_color }]}>
                <FlatList
                    data={searchResults}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.suggestionItem}
                            onPress={() => handleSuggestItemClick(item.title)}
                        >
                            <GlobalText
                                style={[styles.suggestionText, { color: theme.search_suggestions_text_color }]}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {highlightText(item.title, searchText)}
                            </GlobalText>
                        </TouchableOpacity>
                    )}
                    keyExtractor={item => `suggest_${item.title}`}
                    style={styles.suggestionsList}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    ItemSeparatorComponent={renderSeparator}
                />
            </View>
        );
    };

    // 渲染历史搜索列表
    const renderHistorySearch = () => {
        if (historySearchList.length === 0) return null;

        return (
            <View style={styles.historyContainer}>
                <View style={styles.historyHeader}>
                    <View style={styles.historyTitleContainer}>
                        <Text style={[styles.sectionTitle, { color: theme.search_suggestions_text_color }]}>历史搜索</Text>
                        <Image
                            source={deleteIcon}
                            style={[styles.clearHistoryIcon, { tintColor: theme.search_icon_color, marginLeft: xmCarUIEle(32) }]}
                        />
                    </View>
                    <TouchableOpacity
                        onPress={handleClearHistory}
                        style={styles.clearHistoryButton}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                    </TouchableOpacity>
                </View>
                <View style={styles.historyList}>
                    {historySearchList.slice(0, 10).map((item: string, index: number) => (
                        <TouchableOpacity
                            key={`history_${index}`}
                            style={[styles.tag, { backgroundColor: theme.search_tag_bg_color }]}
                            onPress={() => handleSuggestItemClick(item)}
                        >
                            <Text style={[styles.tagText, { color: theme.search_tag_text_color }]}>
                                {item}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        );
    };

    // 渲染推荐搜索
    const renderRecommendSearch = () => {
        if (recommendData.length === 0) return null;

        return (
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.search_suggestions_text_color }]}>推荐搜索</Text>
                </View>
                <View style={styles.tagContainer}>
                    {recommendData.slice(0, 10).map((item, index) => (
                        <TouchableOpacity
                            key={`recommend_${index}_${item.search_word}`}
                            style={[styles.tag, { backgroundColor: theme.search_tag_bg_color }]}
                            onPress={() => handleSuggestItemClick(item.search_word)}
                        >
                            <Text style={[styles.tagText, { color: theme.search_tag_text_color }]}>
                                {item.search_word}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        );
    };

    // 渲染主内容区域
    const renderMainContent = () => {
        if (showTabs) {
            return (
                <>
                    {renderTabs()}
                    {renderSearchResults()}
                </>
            );
        } else if (!isInputFocused || !searchText) {
            return (
                <>
                    {showHistory && renderHistorySearch()}
                    {showRecommend && renderRecommendSearch()}
                </>
            );
        }

        return null;
    };

    // 渲染空数据提示
    const renderEmptyComponent = () => (
        <EmptyContentView style={styles.emptyContainer} />
    );

    // 渲染网络异常提示
    const renderNetworkError = () => (
        <NetworkErrorView style={styles.emptyContainer} />
    );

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

    // 获取列表项的key
    const getItemKey = useCallback((item: FlatListItem | UnifiedSearchItem): string => {
        if ('type' in item) {
            if (item.type === 'header') {
                return `header_${item.title}`;
            }
            return `${item.type}_${item.id}`;
        }
        return `search_${selectedTab}_${(item as UnifiedSearchItem).id}`;
    }, [selectedTab]);

    // 统一的渲染函数
    const renderItem = useCallback(({ item }: { item: FlatListItem | UnifiedSearchItem }) => {
        if ('type' in item) {
            switch (item.type) {
                case 'header':
                    return renderSectionHeader({ item });
                case 'bestMatch':
                    return renderBestMatchItem({ item });
                case 'Common':
                    return renderAlbumItem({ item });
                default:
                    return null;
            }
        } else {
            return renderCommonItem(item);
        }
    }, [searchText, theme, selectedTab]);

    // 渲染分组标题（加粗）
    const renderSectionHeader = ({ item }: { item: SectionHeader }) => (
        <View style={{ paddingTop: xmCarUIEle(16), backgroundColor: 'transparent' }}>
            <Text style={{ fontWeight: 'bold', fontSize: xmCarUIEle(36), color: theme.search_header_text_color }}>{item.title}</Text>
        </View>
    );

    // 渲染搜索结果列表
    const renderSearchResults = () => {
        if (isLoading) {
            return (
                <View style={styles.searchResultsContainer}>
                    {renderLoading()}
                </View>
            );
        }

        const currentData = selectedTab === SearchTab.FEATURED ? featuredList : searchListData;
        if (!currentData || currentData.length === 0) {
            if (showTabs) {
                return (
                    <View style={styles.searchResultsContainer}>
                        {isNetworkError ? renderNetworkError() : renderEmptyComponent()}
                    </View>
                );
            }
            return (
                <View style={styles.searchResultsContainer}>
                    {renderEmptyComponent()}
                </View>
            );
        }

        const renderGridItem = ({ item, index }: { item: UnifiedSearchItem | FlatListItem, index: number }) => {
            // 如果是 header 类型，让它单独占一行
            if ('type' in item && item.type === 'header') {
                return (
                    <View style={styles.headerContainer}>
                        {renderItem({ item })}
                    </View>
                );
            }

            // 其他类型使用网格布局
            return (
                <View style={[
                    selectedTab === SearchTab.FEATURED ? styles.singleItemContainer : styles.gridItemContainer,
                    selectedTab !== SearchTab.FEATURED && finalShowTwoColumns && { marginRight: index % 2 === 0 ? xmCarUIEle(56) : 0 }
                ]}>
                    {renderItem({ item })}
                </View>
            );
        };

        // 处理数据，将 header 类型单独分组
        const processData = (data: (UnifiedSearchItem | FlatListItem)[]) => {
            if (!data || data.length === 0) return [];

            const result: (UnifiedSearchItem | FlatListItem)[] = [];
            let currentGroup: (UnifiedSearchItem | FlatListItem)[] = [];

            data.forEach((item, index) => {
                const nextItem = data[index + 1];
                const isHeader = 'type' in item && item.type === 'header';
                const isNextHeader = nextItem && 'type' in nextItem && nextItem.type === 'header';
                const isLastItem = index === data.length - 1;

                if (isHeader) {
                    // 如果当前组有数据，先添加到结果中
                    if (currentGroup.length > 0) {
                        result.push(...currentGroup);
                        currentGroup = [];
                    }
                    // 添加 header
                    result.push(item);
                } else {
                    currentGroup.push(item);
                    // 如果是最后一个项目或者下一个是 header，将当前组添加到结果中
                    if (isLastItem || isNextHeader) {
                        result.push(...currentGroup);
                        currentGroup = [];
                    }
                }
            });

            return result;
        };

        const processedData = processData(currentData);

        return (
            <View style={styles.searchResultsContainer}>
                <FlatList
                    key={selectedTab}
                    data={processedData}
                    renderItem={renderGridItem}
                    keyExtractor={getItemKey}
                    style={styles.searchResults}
                    contentContainerStyle={[
                        styles.searchResultsContent,
                        {
                            paddingHorizontal: xmCarUIEle(56),
                            paddingBottom: xmCarUIEle(20)
                        }
                    ]}
                    showsVerticalScrollIndicator={false}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={isLoadingMore ? renderLoading : null}
                    initialNumToRender={20}
                    windowSize={10}
                    maxToRenderPerBatch={20}
                    updateCellsBatchingPeriod={10}
                    getItemLayout={(data, index) => ({
                        length: xmCarUIEle(134),
                        offset: xmCarUIEle(134) * index,
                        index,
                    })}
                />
            </View>
        );
    };

    const imageSize = xmCarUIEle(120);
    const w = SCREEN_WIDTH > SCREEN_HEIGHT ? SCREEN_WIDTH : SCREEN_HEIGHT
    const albumItemWidth = selectedTab === SearchTab.FEATURED
        ? w - xmCarUIEle(520) - xmCarUIEle(56) * 2
        : finalShowTwoColumns
            ? (w - xmCarUIEle(520) - xmCarUIEle(56) * 2 - xmCarUIEle(56)) / 2
            : w - xmCarUIEle(56) * 2;  // 竖屏时撑满屏幕

    // 渲染通用的项（非精选tab下的专辑、声音、广播、主播等）
    const renderCommonItem = (item: UnifiedSearchItem) => {
        return (
            <TouchableOpacity
                style={[
                    styles.searchItem,
                    {
                        width: albumItemWidth,
                    }
                ]}
                onPress={() => handleCommonSearchItemClick(item, selectedTab)}
            >
                <View
                    style={[
                        styles.imageContainer,
                        { marginRight: xmCarUIEle(16) },
                        selectedTab === SearchTab.ANCHOR && {
                            borderRadius: imageSize / 2,
                            width: imageSize,
                            height: imageSize,
                            overflow: 'hidden',
                        }
                    ]}
                >
                    {/* {selectedTab === SearchTab.ALBUM ? ( */}
                    {true ? (
                        <CoverImage
                            cover={item.image?.url || ''}
                            playCount={item.play_count}
                            tags={item.subscript_configs}
                            playerId={item.id.toString()}
                            style={{
                                width: xmCarUIEle(134),
                                height: xmCarUIEle(120),
                            }}
                            payType={item.pay_type}
                            hideTag={!!item.album_id}
                        />
                    ) : (
                        <View style={{ width: xmCarUIEle(120), height: xmCarUIEle(120) }} >
                            <FastImage
                                source={defaultSource as any}
                                style={styles.coverImage}
                                resizeMode="cover"
                            />

                            {item.imageUrl && (
                                <FastImage
                                    source={{ uri: item.imageUrl }}
                                    style={styles.coverImage}
                                    resizeMode="cover"
                                />
                            )}
                        </View>
                    )}
                </View>
                <View style={[
                    styles.itemContent,
                    {
                        flex: 1
                    }
                ]}>
                    <Text
                        style={[styles.itemTitle, { color: theme.search_item_title_color }]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {highlightText(item.title, searchText)}
                    </Text>

                    {selectedTab === SearchTab.RADIO && !!item.intro && (
                        <Text
                            style={[styles.itemSubtitle, { color: theme.search_item_subtitle_color }]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item.intro}
                        </Text>
                    )}

                    <View style={styles.playCountContainer}>
                        <Image
                            source={selectedTab === SearchTab.ANCHOR ? fansIcon : playIcon}
                            style={[styles.playCountIcon, { tintColor: theme.search_play_count_icon_color }]}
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
        );
    };

    // 渲染专辑/普通item项
    const renderAlbumItem = ({ item }: { item: CommonItem }) => {

        return (
            <TouchableOpacity
                style={[
                    styles.searchItem,
                    {
                        width: albumItemWidth,
                    }
                ]}
                onPress={() => handleSearchItemClick(item)}
            >
                <View style={[
                    styles.imageContainer,
                    {
                        marginRight: xmCarUIEle(16)
                    }
                ]}>
                    <View
                        style={[
                            styles.imageContainer,
                            { marginRight: xmCarUIEle(16) },
                            isAnchorType(item.searchType) && {
                                borderRadius: imageSize / 2,
                                width: imageSize,
                                height: imageSize,
                                overflow: 'hidden',
                            }
                        ]}
                    >
                        {/* {isAlumnType(item.searchType) ? ( */}
                        {true ? (
                            <CoverImage
                                cover={item.img}
                                playCount={item.play_count}
                                tags={item.subscript_configs}
                                playerId={item.id.toString()}
                                style={{
                                    width: xmCarUIEle(134),
                                    height: xmCarUIEle(120),
                                }}
                                payType={item.pay_type}
                                hideTag={!!item.album_id}
                            />
                        ) : (
                            <View style={{ width: xmCarUIEle(120), height: xmCarUIEle(120) }} >
                                <FastImage
                                    source={defaultSource as any}
                                    style={styles.coverImage}
                                    resizeMode="cover"
                                />

                                {item.imageUrl && (
                                    <FastImage
                                        source={{ uri: item.imageUrl }}
                                        style={styles.coverImage}
                                        resizeMode="cover"
                                    />
                                )}
                            </View>
                        )}
                    </View>
                </View>
                <View style={[
                    styles.itemContent,
                    {
                        flex: 1
                    }
                ]}>
                    <Text
                        style={[styles.itemTitle, { color: theme.search_item_title_color }]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {highlightText(item.title, searchText)}
                    </Text>

                    <View style={styles.playCountContainer}>
                        <Image
                            source={item.isUser ? fansIcon : playIcon}
                            style={[styles.playCountIcon, { tintColor: theme.search_play_count_icon_color }]}
                        />
                        <Text
                            style={[styles.playCount, { color: theme.search_play_count_color }]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {formatPlayCount(item.play_count)}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    // 渲染最佳匹配项
    const renderBestMatchItem = ({ item }: { item: BestMatchItemType }) => {
        return (
            <BestMatchItem
                item={item}
                subscript_configs={item.subscript_configs}
                onPress={() => handleSearchItemClick(item)}
                searchText={searchText}
            />
        )
    };

    // 渲染主组件
    return (
        <View style={{ flex: 1, backgroundColor: theme.bg_color }}>
            <StatusBarView />
            {/* 绝对定位的搜索建议弹窗 */}

            {/* 主体内容可滚动，点击空白收起键盘 */}
            <View style={styles.container}>
                {renderSearchInput()}
                {renderSearchSuggestions()}
                {renderMainContent()}
            </View>

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: xmCarUIEle(65),
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: xmCarUIEle(56),
        zIndex: 101,
    },
    backButton: {
        padding: xmCarUIEle(8),
        marginRight: xmCarUIEle(16),
        width: xmCarUIEle(56),
    },
    backIcon: {
        width: xmCarUIEle(48),
        height: xmCarUIEle(48),
    },
    searchBarContainer: {
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        height: xmCarUIEle(74),
        backgroundColor: '#fff',
        borderRadius: xmCarUIEle(100),
        paddingHorizontal: xmCarUIEle(16),
    },
    suggestionsContainer: {
        position: 'absolute',
        top: xmCarUIEle(100),
        left: xmCarUIEle(56) + xmCarUIEle(56) + xmCarUIEle(16),  // header的padding + backButton的marginRight + searchBar的paddingHorizontal
        height: xmCarUIEle(550),
        backgroundColor: 'rgba(84, 47, 47, 0.5)',
        paddingTop: xmCarUIEle(36),
        borderTopLeftRadius: xmCarUIEle(20),
        borderTopRightRadius: xmCarUIEle(20),
        zIndex: 100,
    },
    searchIcon: {
        width: xmCarUIEle(42),
        height: xmCarUIEle(42),
        marginRight: xmCarUIEle(16),
    },
    input: {
        flex: 1,
        fontSize: xmCarUIEle(24),
        padding: 0,
    },
    clearButton: {
        padding: xmCarUIEle(8),
    },
    clearIcon: {
        width: xmCarUIEle(32),
        height: xmCarUIEle(32),
    },
    suggestionsList: {
        flex: 1,
    },
    suggestionItem: {
        height: xmCarUIEle(88),
        paddingHorizontal: xmCarUIEle(64),
        justifyContent: 'center',
    },
    suggestionText: {
        fontSize: xmCarUIEle(28),
        lineHeight: xmCarUIEle(40),
    },
    separatorLine: {
        height: StyleSheet.hairlineWidth,
        marginHorizontal: xmCarUIEle(64),
    },
    searchResultsContainer: {
        flex: 1,
        position: 'relative',
    },
    searchResults: {
        flex: 1,
    },
    searchResultsContent: {
        flexGrow: 1,
        paddingBottom: xmCarUIEle(20),
    },
    searchItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: xmCarUIEle(16),
    },
    imageContainer: {
        position: 'relative',
        borderRadius: xmCarUIEle(6),
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
    },
    itemImage: {
        width: '100%',
        height: '100%',
    },
    itemContent: {
        marginLeft: xmCarUIEle(20),
        justifyContent: 'space-between',
    },
    itemTitle: {
        fontSize: xmCarUIEle(28),
        marginBottom: xmCarUIEle(8),
    },
    playCountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    playCountIcon: {
        width: xmCarUIEle(24),
        height: xmCarUIEle(24),
        marginRight: xmCarUIEle(6),
    },
    playCount: {
        marginTop: xmCarUIEle(8),
        fontSize: xmCarUIEle(24),
    },
    section: {
        marginBottom: xmCarUIEle(48),
        paddingHorizontal: xmCarUIEle(56),
        marginTop: xmCarUIEle(50),
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sectionTitle: {
        fontSize: xmCarUIEle(36),
        fontWeight: 'bold',
    },
    deleteIcon: {
        width: xmCarUIEle(40),
        height: xmCarUIEle(40),
    },
    tagContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: xmCarUIEle(32),
    },
    tag: {
        paddingHorizontal: xmCarUIEle(40),
        paddingVertical: xmCarUIEle(16),
        borderRadius: 0,
        marginLeft: 0,
        marginRight: xmCarUIEle(24),
        marginBottom: xmCarUIEle(24),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 1)'
    },
    tagText: {
        fontSize: xmCarUIEle(28),
        textAlign: 'center',
        includeFontPadding: true,
        borderRadius: xmCarUIEle(4),
    },
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: xmCarUIEle(56),
        marginBottom: xmCarUIEle(20),
        marginTop: xmCarUIEle(52),
    },
    tab: {
        paddingHorizontal: xmCarUIEle(24),
        paddingVertical: xmCarUIEle(12),
        marginRight: xmCarUIEle(80),
    },
    selectedTab: {
    },
    tabText: {
        includeFontPadding: true,
        fontSize: xmCarUIEle(32),
        color: 'rgba(68, 68, 68, 1)'
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: xmCarUIEle(40),
    },
    loadingText: {
        fontSize: xmCarUIEle(28),
        marginTop: xmCarUIEle(20),
    },
    emptyContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        left: 0,
        right: 0,
        top: '40%',
        transform: [{ translateY: -xmCarUIEle(110) }]  // 图片高度200 + 文字大约20的一半，让整体在垂直中心
    },
    emptyImage: {
        width: xmCarUIEle(200),
        height: xmCarUIEle(200),
        marginBottom: xmCarUIEle(20),
    },
    emptyText: {
        fontSize: xmCarUIEle(24),
        textAlign: 'center',
    },
    historyContainer: {
        paddingHorizontal: xmCarUIEle(56),
        marginTop: xmCarUIEle(46),
    },
    historyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    historyTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    clearHistoryButton: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    clearHistoryIcon: {
        width: xmCarUIEle(32),
        height: xmCarUIEle(32),
    },
    historyList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginLeft: 0,
        marginRight: 0,
        marginTop: xmCarUIEle(32),
    },
    bestMatchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: xmCarUIEle(32),
    },

    bestMatchImageContainer: {
        borderRadius: xmCarUIEle(12),
        overflow: 'hidden',
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    bestMatchImage: {
        width: '100%',
        height: '100%',
    },
    bestMatchContent: {
        flex: 1,
        marginLeft: xmCarUIEle(24),
        justifyContent: 'space-between',
    },
    bestMatchTitle: {
        fontSize: xmCarUIEle(32),
        fontWeight: 'bold',
        marginBottom: xmCarUIEle(16),
        lineHeight: xmCarUIEle(44),
    },
    bestMatchPlayCount: {
        fontSize: xmCarUIEle(28),
        color: '#999',
    },
    bestMatchPlayerIcon: {
        position: 'absolute',
        left: xmCarUIEle(8),
        bottom: xmCarUIEle(8),
        width: xmCarUIEle(48),
        height: xmCarUIEle(48),
        zIndex: 1,
    },
    gridColumnWrapper: {
        justifyContent: 'space-between',
        marginBottom: xmCarUIEle(86)
    },
    headerContainer: {
        width: '100%',
        marginBottom: xmCarUIEle(32)
    },
    gridItemContainer: {
        flex: 1,
        width: '100%'
    },
    singleItemContainer: {
        width: '100%'
    },
    itemSubtitle: {
        fontSize: xmCarUIEle(24),
        marginBottom: xmCarUIEle(8),
    },
    loadingMoreContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: xmCarUIEle(20),
    },
    loadingMoreText: {
        fontSize: xmCarUIEle(24),
        marginLeft: xmCarUIEle(10),
    },
    vipIcon: {
        position: 'absolute',
        left: 0,
        top: 0,
        width: xmCarUIEle(68),
        height: xmCarUIEle(30),
        zIndex: 2
    },
    playerIconWrapper: {
        position: 'absolute',
        left: xmCarUIEle(0),
        bottom: xmCarUIEle(0),
        zIndex: 2,
    },
    playerIcon: {
        width: xmCarUIEle(64),
        height: xmCarUIEle(64),
        resizeMode: 'cover',
    },
    coverImage: {
        width: '100%',
        height: '100%',
    },
})

export default SearchPage
