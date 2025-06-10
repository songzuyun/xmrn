import React, {memo, useContext, useEffect, useRef, useState} from 'react'
import {
    View,
    StyleSheet,
    Image,
    Text,
    SafeAreaView,
    TouchableOpacity,
    ScrollView,
    Animated,
    Dimensions, ActivityIndicator, NativeModules
} from 'react-native'
import {
    xmCarUIEle,
    xmCarUIFont,
    xmCarUIHSpace,
    xmCarUIVSpace,
} from '../../utils/bigScreen'
import {ThemeContext} from '../../context/themeContext'
import CommonView from "../../components/CommonView"
import {requestMySubscribeList} from "../../services/requestSubscribeList"
import AlbumItem from "./AlbumItem"
import ListFooter from "../CategoryListPage/ListFooter"
import {FetchStatus} from "../../types/fetchStatus"
import Header from "../../components/Header"
import {RouteProp, useRoute, useNavigation} from "@react-navigation/native"
import {SubscribeItemData} from "../../types/tabContent"
import {getItemsPerRow, ListType} from "../../utils/layoutUtils"
import {useContainerSize} from "../../context/ContainerSizeContext"
import {ScrollAnalyticWapper} from "@xmly/react-native-page-analytics"
import default_none_wifi from "../../appImages/default_none_wifi"
import default_none_content from "../../appImages/default_none_content"
import {FlashList} from "@shopify/flash-list"
import {RootNavigationProps} from '../../routes/type'
import {PageType} from "../../types/pageType";
import StatusBarView from '../../components/StatusBarView';
import NativePage from '../../specs/NativePage'

interface RouteParams {
    title: string
}

type SubscribePageRouteProp = RouteProp<{
    SubscribePage: RouteParams
}, 'SubscribePage'>

type FilterType = 'default' | 'recentUpdate' | 'newSubscribe'

const SubscribePage = () => {
    const theme = useContext(ThemeContext)
    const route = useRoute<SubscribePageRouteProp>()
    const {title} = route.params
    const [itemsPerRow, setItemsPerRow] = useState(2)
    const [subscribeList, setSubscribeList] = useState<SubscribeItemData[]>([])
    const [fetchStatus, setFetchStatus] = useState<FetchStatus>(FetchStatus.UNSET)
    const [hasMore, setHasMore] = useState(true)
    const {containerWidth} = useContainerSize()
    const pageNo = useRef(1)
    const navigation = useNavigation<RootNavigationProps>()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [activeFilter, setActiveFilter] = useState<FilterType>('default')

    const filterTabs = [
        {type: 'default', label: '默认'},
        {type: 'recentUpdate', label: '最近更新'},
        {type: 'newSubscribe', label: '最新订阅'}
    ]

    useEffect(() => {
        if (containerWidth) {
            const count = getItemsPerRow(containerWidth, ListType.Album_Card)
            setItemsPerRow(count)
        }
    }, [containerWidth])

    useEffect(() => {
        NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        pageNo.current = 1
        setHasMore(true)
        setFetchStatus(FetchStatus.loading)
        fetchSubscribeList()
        const unsubscribeFocus = navigation.addListener('focus', () => {
            // 页面获得焦点时重新设置全屏
            NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        });
        return () => {
            console.log('🎵🎵🎵 移除事件监听器');
            unsubscribeFocus()
        };
    }, [])


    const handleRetry = () => {
        setFetchStatus(FetchStatus.loading)
        fetchSubscribeList()
    }

    const handleFilterChange = (filterType: FilterType) => {
        if (activeFilter === filterType) return
        setActiveFilter(filterType)
        pageNo.current = 1
        setFetchStatus(FetchStatus.loading)
        fetchSubscribeList(1, filterType)
    }

    const fetchSubscribeList = async (pageNo: number = 1, filterType: FilterType = 'default') => {
        try {
            setLoading(true)
            const currentPageNo = pageNo
            const response = await requestMySubscribeList(currentPageNo, filterType)
            const resParsed = JSON.parse(response)

            if (resParsed && resParsed.code === '200') {
                if (currentPageNo === 1) {
                    setSubscribeList(resParsed.items)
                } else {
                    setSubscribeList(prev => [...prev, ...resParsed.items])
                }

                const hasMoreData = resParsed.items.length > 0 && currentPageNo < resParsed.pages
                if (hasMoreData) {
                    setHasMore(true)
                } else {
                    setHasMore(false)
                }
                setFetchStatus(FetchStatus.finished)
            } else {
                console.error('获取订阅数据失败', `code:${resParsed.code},massage:${resParsed.massage}`)
                setFetchStatus(FetchStatus.finished)
            }
        } catch (error) {
            console.error('获取订阅数据失败', error)
            setFetchStatus(FetchStatus.error)
        } finally {
            setLoading(false)
        }
    }

    const handleLoadMore = () => {
        if (!loading && hasMore) {
            const nextPage = pageNo.current + 1
            pageNo.current = nextPage
            fetchSubscribeList(nextPage, activeFilter)
        }
    }

    const renderFilterTabs = () => {
        return (
            <View style={[styles.tabsWrapper, {backgroundColor: theme.select_tab_bg_color}]}>
                <ScrollView
                    horizontal
                    contentContainerStyle={styles.tabsContainer}
                    style={styles.scrollView}>
                    {filterTabs.map((tab) => (
                        <TouchableOpacity
                            activeOpacity={1}
                            key={tab.type}
                            style={[
                                styles.tab,
                                {backgroundColor: theme.select_tab_btn_color},
                                activeFilter === tab.type && styles.activeTab,
                                activeFilter === tab.type && {backgroundColor: theme.select_tab_active_btn_color}
                            ]}
                            onPress={() => handleFilterChange(tab.type as FilterType)}
                        >
                            <Text
                                style={[
                                    styles.tabText,
                                    {color: theme.select_tab_title_color},
                                    activeFilter === tab.type && styles.activeTabText,
                                    activeFilter === tab.type && {color: theme.select_tab_active_title_color}
                                ]}
                            >
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>
        )
    }

    const renderSubscribeItem = ({item}: { item: SubscribeItemData }) => {
        return (
            <AlbumItem
                key={item.id}
                album={item}
            />
        )
    }

    const renderSubscribeContent = () => {
        return (
            <ScrollAnalyticWapper viewStyle={{flex: 1}}>
                {fetchStatus === FetchStatus.loading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#FF4F4F"/>
                    </View>
                )}
                {fetchStatus === FetchStatus.error && (
                    <View style={styles.errorStatus}>
                        <CommonView
                            label='噢，你的网络出国旅游了'
                            renderImage={() => (
                                <Image
                                    style={{
                                        width: xmCarUIEle(360),
                                        height: xmCarUIEle(360),
                                    }}
                                    source={default_none_wifi}
                                />
                            )}
                            handlePress={handleRetry}
                        />
                    </View>
                )}
                {fetchStatus === FetchStatus.finished && subscribeList.length === 0 && (
                    <View style={styles.errorStatus}>
                        <CommonView
                            label='这里什么都没有，要不咱们看看别的'
                            renderImage={() => (
                                <Image
                                    style={{
                                        width: xmCarUIEle(360),
                                        height: xmCarUIEle(360),
                                    }}
                                    source={default_none_content}
                                />
                            )}
                        />
                    </View>
                )}
                {fetchStatus === FetchStatus.finished && subscribeList.length > 0 && (
                    renderItemList()
                )}
            </ScrollAnalyticWapper>
        )
    }

    const renderItemList = () => {
        return (
            <View style={styles.content}>
                <FlashList
                    showsVerticalScrollIndicator={false}
                    data={subscribeList}
                    renderItem={renderSubscribeItem}
                    estimatedItemSize={200}
                    numColumns={itemsPerRow}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.1}
                    ListFooterComponent={renderListFooter}
                />
            </View>
        )
    }

    const renderListFooter = () => {
        console.log('renderListFooter:hasMore', hasMore)
        return <ListFooter onShow={handleLoadMore} hasMore={hasMore}/>
    }

    return (
        <SafeAreaView style={[styles.container, {backgroundColor: theme.bg_color}]}>
            <StatusBarView />
            <Header title={title}/>
            {renderFilterTabs()}
            {renderSubscribeContent()}
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingStart: xmCarUIEle(56),
        marginTop: xmCarUIEle(20),
    },
    errorStatus: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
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
    tabsWrapper: {
        backgroundColor: '#EBEBEB',
        height: xmCarUIEle(90),
        alignSelf: 'flex-start',
        justifyContent: 'center',
        marginHorizontal: xmCarUIEle(56),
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
        backgroundColor: '#fff',
    },
    tabText: {
        fontSize: xmCarUIEle(28),
        fontWeight: 'normal',
        color: '#666666',
    },
    activeTabText: {
        color: '#333333',
        fontWeight: 'bold',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: xmCarUIEle(40),
    },
})

export default memo(SubscribePage)
