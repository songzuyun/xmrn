import {
    View,
    StyleSheet,
    Text,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Image,
    NativeSyntheticEvent, NativeScrollEvent, NativeModules
} from 'react-native'
import Header from '../../components/Header'
import React, {useState, useEffect, useRef, useContext} from 'react'
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native'
import {xmCarUIEle, xmCarUIFont, xmCarUIVSpace} from '../../utils/bigScreen'
import {requestCategory, requestCategoryAlbum,} from "../../services/requestCategory";
import {CategoryAlbumList, categoryDetails, SortList, TagList} from "../../types/categoryDetails";
import {AlbumT} from "../../types/tabContent";
import {FetchStatus} from "../../types/fetchStatus";
import {useContainerSize} from "../../context/ContainerSizeContext";
import {InViewPort} from "@xmly/rn-components";
import {ListFooterInViewPortGroupName, TAB_HEADER_MARGIN_BOTTOM} from "../../constants";
import {ScrollAnalyticWapper} from "@xmly/react-native-page-analytics";
import CommonView from "../../components/CommonView";
import default_none_wifi from "../../appImages/default_none_wifi";
import default_none_content from "../../appImages/default_none_content";
import {FlashList} from "@shopify/flash-list";
import AlbumItem from "./AlbumItem";
import ListFooter from "../../components/ListFooter";
import {getItemsPerRow, ListType} from "../../utils/layoutUtils";
import {ThemeContext} from "../../context/themeContext";
import {safetyToString} from "@xmly/rn-utils";
import {RootNavigationProps} from "../../routes/type";
import {PageType} from "../../types/pageType";
import StatusBarView from '../../components/StatusBarView';
import NativePage from '../../specs/NativePage'

interface RouteParams {
    categoryId: number
    categoryName: string
}

type CategoryListRouteProp = RouteProp<{ CategoryList: RouteParams }, 'CategoryList'>

const CategoryListPage = () => {
    const route = useRoute<CategoryListRouteProp>()
    const {categoryId, categoryName} = route.params
    const theme = useContext(ThemeContext)
    const navigation = useNavigation<RootNavigationProps>()
    const [activeTab, setActiveTab] = useState(0)
    const [activeSortOption, setActiveSortOption] = useState(0)
    const [sortOptions, setSortOptions] = useState<SortList[]>([])
    const [tabs, setTabs] = useState<TagList[]>([])
    const [currentSelection, setCurrentSelection] = useState<{
        tab: TagList | null;
        sort: SortList | null;
    }>({
        tab: null,
        sort: null
    })
    const [itemsPerRow, setItemsPerRow] = useState(2); // 默认每行2个
    const pageNo = useRef(1)
    const [contentList, setContentList] = useState<AlbumT[]>([])
    const [fetchStatus, setFetchStatus] = useState<FetchStatus>(FetchStatus.UNSET)
    const [hasMore, setHasMore] = useState(true)
    const {containerWidth, containerHeight} = useContainerSize()
    const [isLoadingMore, setIsLoadingMore] = useState(false)

    useEffect(() => {
        if (containerWidth) {
            const count = getItemsPerRow(containerWidth, ListType.Album_Card);

            setItemsPerRow(count);
            console.log('initLayout count = ' + count)
        }
    }, [containerWidth]);

    // 监听选择状态变化
    useEffect(() => {
        console.log('currentSelection changed:', currentSelection)
        if (currentSelection.tab && currentSelection.sort) {
            console.log('开始请求数据:', {
                categoryId,
                sort: currentSelection.sort.value,
                tab: currentSelection.tab.id_str,
                pageNo: pageNo.current
            })
            // 重置页码和列表
            pageNo.current = 1
            setContentList([])
            setHasMore(true)
            setFetchStatus(FetchStatus.loading)
            // 请求数据
            fetchAlbumList()
        }
    }, [currentSelection])

    const handleTabSelect = (index: number) => {
        if (activeTab === index) {
            return
        }
        console.log('handleTabSelect:', index, tabs[index])
        setActiveTab(index)
        setCurrentSelection(prev => {
            const newSelection = {
                ...prev,
                tab: tabs[index],
                sort: prev.sort || sortOptions[0]
            }
            console.log('newSelection:', newSelection)
            return newSelection
        })
    }

    const handleSortSelect = (index: number) => {
        if (activeSortOption === index) {
            return
        }
        setActiveSortOption(index)
        setCurrentSelection(prev => ({
            ...prev,
            sort: sortOptions[index]
        }))
    }

    const fetchCategories = async () => {
        try {
            const response = await requestCategory(safetyToString(categoryId))
            const categoryDetail: categoryDetails = JSON.parse(response)

            const newSortOptions = categoryDetail.sort_list
            setSortOptions(newSortOptions)

            const newTabs = categoryDetail.tag_list
            setTabs(newTabs)

            // 数据加载完成后设置初始选择状态
            setCurrentSelection({
                tab: newTabs[0],
                sort: newSortOptions[0]
            })
        } catch (error) {
            console.error('获取分类失败:', error)
        }
    }

    useEffect(() => {
        NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        fetchCategories()
        const unsubscribeFocus = navigation.addListener('focus', () => {
            // 页面获得焦点时重新设置全屏
            NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        });
        return () => {
            console.log('🎵🎵🎵 移除事件监听器');
            unsubscribeFocus()
        };
    }, [])

    const renderSortOptions = () => {
        if (sortOptions.length === 0) {
            return null
        }
        return (
            <View style={[styles.tabsWrapper, {backgroundColor: theme.select_tab_bg_color}]}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.tabsContainer}>
                    {sortOptions.map(item => item.name).map((option, index) => (
                        <TouchableOpacity
                            activeOpacity={1}
                            key={index}
                            style={[
                                styles.tab,
                                {backgroundColor: theme.select_tab_btn_color},
                                activeSortOption === index && styles.activeTab,
                                activeSortOption === index && {backgroundColor: theme.select_tab_active_btn_color}
                            ]}
                            onPress={() => handleSortSelect(index)}>
                            <Text style={[
                                styles.tabText,
                                {color: theme.select_tab_title_color},
                                activeSortOption === index && styles.activeTabText,
                                activeSortOption === index && {color: theme.select_tab_active_title_color}
                            ]}>
                                {option}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>
        )
    }

    const renderTabs = () => {
        if (tabs.length === 0) {
            return null
        }
        return (
            <View style={[styles.tabsWrapper, {backgroundColor: theme.select_tab_bg_color}]}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.tabsContainer}
                    style={styles.scrollView}>
                    {tabs.map(item => item.name).map((tab, index) => (
                        <TouchableOpacity
                            activeOpacity={1}
                            key={index}
                            style={[
                                styles.tab,
                                {backgroundColor: theme.select_tab_btn_color},
                                activeTab === index && styles.activeTab,
                                activeTab === index && {backgroundColor: theme.select_tab_active_btn_color}
                            ]}
                            onPress={() => handleTabSelect(index)}>
                            <Text style={[
                                styles.tabText,
                                {color: theme.select_tab_title_color},
                                activeTab === index && styles.activeTabText,
                                activeTab === index && {color: theme.select_tab_active_title_color}
                            ]}>
                                {tab}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>
        )
    }

    const renderAlbumContent = () => {
        return (
            <ScrollAnalyticWapper
                viewStyle={{flex: 1}}>
                {fetchStatus === FetchStatus.loading && (
                    <View style={styles.loadWrapper}>
                        <Text style={[styles.loadMore, {color: theme.album_page_sub_title_color}]}>
                            加载中...
                        </Text>
                    </View>
                )}
                {fetchStatus === FetchStatus.error && (
                    <View style={styles.content}>
                        <CommonView
                            label='噢，你的网络出国旅游了'
                            renderImage={() => {
                                return (
                                    <Image
                                        style={{
                                            width: xmCarUIEle(360),
                                            height: xmCarUIEle(360),
                                        }}
                                        source={default_none_wifi}
                                    />
                                )
                            }}
                            handlePress={handleRetry}
                        />
                    </View>
                )}
                {fetchStatus === FetchStatus.finished && contentList.length === 0 && (
                    <View style={styles.content}>
                        <CommonView
                            label='这里什么都没有，要不咱们看看别的'
                            renderImage={() => {
                                return (
                                    <Image
                                        style={{
                                            width: xmCarUIEle(360),
                                            height: xmCarUIEle(360),
                                        }}
                                        source={default_none_content}
                                    />
                                )
                            }}
                        />
                    </View>
                )}
                {fetchStatus === FetchStatus.finished && contentList.length > 0 && (
                    <View style={styles.content}>
                        <FlashList
                            showsVerticalScrollIndicator={false}
                            data={contentList}
                            numColumns={itemsPerRow}
                            keyExtractor={(_, index) => `${index}_${_.id}`}
                            renderItem={renderItem}
                            onScroll={handleScroll}
                            onEndReached={onEndReached}
                            onEndReachedThreshold={0.5}
                            ListFooterComponent={renderListFooter}
                        />
                    </View>
                )}
            </ScrollAnalyticWapper>
        )
    }

    const listFooterInViewChecker = useRef(
        InViewPort.getCheckBatcher(ListFooterInViewPortGroupName),
    ).current

    useEffect(() => {
        return () => {
            listFooterInViewChecker.dispose({abort: true})
        }
    }, [])

    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        listFooterInViewChecker.schedule()
        event.persist()
    }

    const fetchAlbumList = async () => {
        try {
            const currentPageNo = pageNo.current
            const res = await requestCategoryAlbum(
                safetyToString(categoryId),
                currentSelection.sort?.value || '',
                currentSelection.tab?.id_str || '',
                currentPageNo
            )

            const resParsed: CategoryAlbumList = JSON.parse(res)
            if (resParsed.items) {
                if (currentPageNo === 1) {
                    setContentList(resParsed.items)
                } else {
                    setContentList(prev => [...prev, ...resParsed.items])
                }
                setHasMore(resParsed.page_no < 10)
                setFetchStatus(FetchStatus.finished)
                // 只有在成功加载数据后才增加页码
                if (resParsed.items.length > 0) {
                    pageNo.current = currentPageNo + 1
                }
            }
        } catch (error) {
            console.log('fetchAlbumList 错误:', error)
            setFetchStatus(FetchStatus.error)
        }
    }

    const onEndReached = async () => {
        if (hasMore && fetchStatus !== FetchStatus.loading && !isLoadingMore) {
            setIsLoadingMore(true)
            await fetchAlbumList()
            setIsLoadingMore(false)
        }
    }

    const handleRetry = () => {
        pageNo.current = 1
        setContentList([])
        setHasMore(true)
        setFetchStatus(FetchStatus.loading)
        fetchAlbumList()
    }

    const renderItem = ({item}: { item: any }) => {
        return <AlbumItem album={item}/>
    }

    const renderListFooter = () => {
        return <ListFooter onShow={onEndReached} hasMore={hasMore}/>
    }

    return (
        <SafeAreaView style={[styles.container, {backgroundColor: theme.bg_color}]}>
            <StatusBarView />
            <Header title={categoryName}/>
            {renderSortOptions()}
            {renderTabs()}
            {renderAlbumContent()}
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    tabsWrapper: {
        height: xmCarUIEle(90),
        alignSelf: 'flex-start',
        justifyContent: 'center',
        marginStart: xmCarUIEle(56),
        marginEnd: xmCarUIEle(36),
        marginBottom: xmCarUIEle(16),
        padding: xmCarUIEle(8),
        borderRadius: xmCarUIEle(6),
    },
    scrollView: {
        flexGrow: 0,
    },
    tabsContainer: {
        flexDirection: 'row',
        flexGrow: 0,
        alignItems: 'center',
    },
    tab: {
        height: xmCarUIEle(73),
        paddingHorizontal: xmCarUIEle(40),
        paddingVertical: xmCarUIEle(16),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: xmCarUIEle(4),
    },
    activeTab: {
    },
    tabText: {
        fontSize: xmCarUIEle(28),
        fontWeight: 'normal',
    },
    activeTabText: {
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
        paddingStart: xmCarUIEle(50),
        marginTop: xmCarUIEle(20),
    },
    loadMore: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: xmCarUIFont(26),
    },
    loadWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: xmCarUIVSpace(40),
    },
})

export default CategoryListPage
