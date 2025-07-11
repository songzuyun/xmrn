import React, { useContext, useEffect, useState } from 'react'
import {
    StyleSheet,
    SafeAreaView,
    View,
    ScrollView,
    TouchableOpacity,
    Text,
    ActivityIndicator,
    NativeModules
} from 'react-native'
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native'
import { RootNavigationProps } from '../../routes/type'
import Header from "../../components/Header";
import { ThemeContext } from "../../context/themeContext";
import { requestRankBatch, requestRankGroups } from "../../services/requestRankList";
import { RankBatch, RankInfo, RankItemInfo, RanksGroup } from "../../types/rankInfo";
import { xmCarUIEle } from "../../utils/bigScreen";
import RankGroup from "../../components/RankGroup";
import { FlashList } from '@shopify/flash-list'
import { PageType } from "../../types/pageType";
import StatusBarView from '../../components/StatusBarView';
import NativePage from '../../specs/NativePage';
import eventRankReport from '../../eventRankReport';

interface RouteParams {
    title: string
    groupType: number
}

type RankAllRouteProp = RouteProp<{ RankAll: RouteParams }, 'RankAll'>

const RankAllPage = () => {
    const navigation = useNavigation<RootNavigationProps>()
    const route = useRoute<RankAllRouteProp>()
    const { title, groupType } = route.params
    const [rankGroup, setRankGroup] = useState<RankInfo[]>([])
    const [rankItemList, setRankItemList] = useState<RankItemInfo[]>([])
    const [currentSelection, setCurrentSelection] = useState<RankInfo>()
    const [activeTab, setActiveTab] = useState(0)
    const theme = useContext(ThemeContext)
    const [isLoading, setIsLoading] = useState(false)

    const fetchRankTabs = async () => {
        try {
            const response = await requestRankGroups()
            const rankGroup: RanksGroup = JSON.parse(response)
            console.log('获取到的rankGroup:', rankGroup)
            setRankGroup(rankGroup)
            // 数据加载完成后设置初始选择状态
            setCurrentSelection(rankGroup[0])
            eventRankReport.rankGroupDetailPageExpo(rankGroup[0].group_name)
        } catch (error) {
            console.error('获取榜单分类失败:', error)
        }
    }

    const fetchRankBatch = async (rank_ids: string) => {
        try {
            if (!rank_ids) {
                console.log('rank_ids为空')
                return
            }
            setIsLoading(true)
            const response = await requestRankBatch(rank_ids)
            const rankBatch: RankBatch = JSON.parse(response)
            //过滤album类型
            const rankList = rankBatch.items.filter(item => item.album_list.length > 0)
            setRankItemList(rankList)
        } catch (error) {
            console.error('获取榜单列表失败:', error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        fetchRankTabs()
        const unsubscribeFocus = navigation.addListener('focus', () => {
            // 页面获得焦点时重新设置全屏
            NativePage.setPageType(PageType.PAGE_TYPE_OTHER);
        });
        return () => {
            console.log('🎵🎵🎵 移除事件监听器');
            unsubscribeFocus()
        };
    }, [])

    useEffect(() => {
        if (currentSelection?.ranks) {
            const rank_ids = currentSelection.ranks.map(item => item.rank_id).join(',')
            fetchRankBatch(rank_ids)
        }
    }, [currentSelection]);

    const handleRankSelect = (index: number) => {
        if (activeTab === index) {
            return
        }
        setActiveTab(index)
        eventRankReport.rankListCategoryClick(rankGroup[index].group_name)
        setCurrentSelection(prev => {
            console.log('handleRankSelect:', `current:${rankGroup[index].group_name}`, `last:${prev?.group_name}`)
            return rankGroup[index]
        })
    }

    const renderRankTab = () => {
        if (rankGroup.length === 0) {
            return null
        }
        return <View style={[styles.tabsWrapper, { backgroundColor: theme.select_tab_bg_color }]}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={[styles.tabsContainer]}
                style={[styles.scrollView]}>
                {rankGroup.map(item => item.group_name).map((tab, index) => (
                    <TouchableOpacity
                        activeOpacity={1}
                        key={index}
                        style={[
                            styles.tab,
                            { backgroundColor: theme.select_tab_btn_color },
                            activeTab === index && styles.activeTab,
                            activeTab === index && { backgroundColor: theme.select_tab_active_btn_color }
                        ]}
                        onPress={() => handleRankSelect(index)}>
                        <Text style={[
                            styles.tabText,
                            { color: theme.select_tab_title_color },
                            activeTab === index && styles.activeTabText,
                            activeTab === index && { color: theme.select_tab_active_title_color }
                        ]}>
                            {tab}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    }

    const renderRankGroups = () => {
        if (!rankGroup || rankGroup.length === 0) {
            return null
        }

        return (
            <View style={styles.groupsContainer}>
                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#FF4F4F" />
                    </View>
                ) : (
                    <FlashList
                        showsVerticalScrollIndicator={false}
                        data={rankItemList}
                        numColumns={2}
                        estimatedItemSize={200}
                        contentContainerStyle={styles.groupsWrapper}
                        renderItem={({ item }) => (
                            <View style={styles.groupItem}>
                                <RankGroup rankItemInfo={item} />
                            </View>
                        )}
                    />
                )}
            </View>
        )
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg_color }]}>
            <StatusBarView />
            <Header title={title} />
            {renderRankTab()}
            {renderRankGroups()}
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F8F8',
    },
    tabsWrapper: {
        backgroundColor: '#EBEBEB',
        height: xmCarUIEle(90),
        alignSelf: 'flex-start',
        justifyContent: 'center',
        marginHorizontal: xmCarUIEle(56),
        marginBottom: xmCarUIEle(32),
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
        textAlignVertical: 'center'
    },
    activeTabText: {
        fontWeight: 'bold',
    },
    groupsContainer: {
        flex: 1,
    },
    groupsWrapper: {
        paddingHorizontal: xmCarUIEle(40),
        paddingBottom: xmCarUIEle(16),
    },
    groupItem: {
        flex: 1,
        paddingHorizontal: xmCarUIEle(14),
        marginBottom: xmCarUIEle(28),
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: xmCarUIEle(40),
    },
})

export default RankAllPage
