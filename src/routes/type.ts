import { StackNavigationProp, StackScreenProps } from '@react-navigation/stack'
import SimilarAlbumPage from "../screens/SimilarAlbumPage";
import AnnouncerAlbumPage from "../screens/AnnouncerAlbumPage";

// 页面跳转参数
export type RootStackParamList = {
    HomePage: undefined
    AlbumListPage: {
        title: string
        cardId: number
        cardSegmentId: number
    }
    RankListPage: {
        title: string
        rankId: string
        contentType: 'TRACK' | 'ALBUM'
    }
    RankAllPage: {
        title: string
        groupType: number
    }
    CategoryListPage: {
        categoryId: number
        categoryName: string
        categoryType: number
    }
    RadioListPage: {
        categoryName: string
        categoryType: number
    }
    SceneListPage: {
        sceneName?: string
        sceneId?: string
        sceneNamespace?: string
        isContentPool?: boolean
    }
    SimilarAlbumPage: {
        albumId: string
        title: string
    }
    AnnouncerAlbumPage: {
        announcerId: string
        title: string
    }
    SceneDetail: {
        sceneId: string
        sceneName: string
    }
    PlayHistoryPage: {
        title: string
    }
    SubscribePage: {
        title: string
    }
    RankDetailPage: {
        title: string
        rank_id: number | string
        isContentPool?: boolean
    }
    PurchasePage: {
        title: string
    }
    PlayPage: {
        mediaId?: string
        albumId?: string
        playSource?: string
        cardId?: string
        trackId?: string
        radioId?: string
        from?: string //1.专辑详情页、2.历史记录列表页、3.我的-历史记录、4.播放条、5.搜索页
    }
    SearchPage: {
        showTwoColumns?: boolean,
        defaultKeyword?: string
        showHistory?: boolean
        showRecommend?: boolean
        isRadio?: boolean
    }
    AlbumDetailPage: {
        title: string
        albumId: number
        fromScheme?: boolean
    }
    AIChannelPlayerPage: {
        source: string;
        sourceRadioId?: string;
        radioType?: string;
    }
    AIChannelListPage: undefined
    AIChannelListDetailPage: {
        type: 'subscribe' | 'official';
    }
    WebViewPage: {
        title: string
        sourceURL: string
    }
    VipPage: {
        title: string
    }
}

export type RootNavigationProps = StackNavigationProp<RootStackParamList>

export type RootScreenProps<T extends keyof RootStackParamList> = StackScreenProps<RootStackParamList, T>

export type HomePageNavigationProp = StackScreenProps<
    RootStackParamList,
    'HomePage'
>

export type AlbumListPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'AlbumListPage'
>

export type AnnouncerAlbumPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'AnnouncerAlbumPage'
>

export type RankListPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'RankListPage'
>

export type SearchPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'SearchPage'
>

export type RankAllPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'RankAllPage'
>

export type CategoryListPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'CategoryListPage'
>

export type SceneListPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'SceneListPage'
>

export type SimilarAlbumPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'SimilarAlbumPage'
>

export type PlayHistoryPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'PlayHistoryPage'
>

export type SubscribePageNavigationProp = StackScreenProps<
    RootStackParamList,
    'SubscribePage'
>

export type PurchasePageNavigationProp = StackScreenProps<
    RootStackParamList,
    'PurchasePage'
>

export type RankDetailPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'RankDetailPage'
>

export type PlayPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'PlayPage'
>

export type AlbumDetailPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'AlbumDetailPage'
>

export type AIChannelPlayerPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'AIChannelPlayerPage'
>

export type AIChannelListPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'AIChannelListPage'
>

export type WebViewPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'WebViewPage'
>

export type VipPageNavigationProp = StackScreenProps<
    RootStackParamList,
    'VipPage'
>