import { click, pageView } from '@xmly/xmlog-rn'

export default {
   
    // 推荐页-排行榜-总榜  控件曝光
    rankGroupDetailPageExpo: (rankCategory: string) => {
        pageView(60709, 'slipPage', {
            rankCategory, // 榜单后台的字段， 例如广播剧
            currPage: 'rankGroupDetailPage',
            exploreType: '1',
        })
    },

    // 推荐页-排行榜-总榜  点击事件
    rankListCategoryClick: (rankCategory: string) => {
        click(60708, 'rankGroupDetailPage', {
            rankCategory, // 榜单后台的字段， 例如广播剧
            currPage: 'rankGroupDetailPage',
        })
    },

    // 推荐页-排行榜-总榜-榜单-查看全部  点击事件
    rankListMoreClick: (rankId: string, rankName: string) => {
        click(60710, 'rankGroupDetailPage', {
            rankId,
            rankName,
            currPage: 'rankGroupDetailPage',
        })
    },

    // 推荐页-排行榜-总榜-列表的item  点击事件 （专辑，声音，主播）
    rankListItemClick: (
        rankId: string,
        contentId: string,
        rankName: string,
        albumId: string,
        albumName: string,
        trackName: string,
        trackId: string,
        positionNew: string) => {
        click(60711, 'rankGroupDetailPage', {
            rankId,
            contentId,
            rankName,
            albumId,
            albumName,
            trackName,
            trackId,
            positionNew,
            currPage: 'rankGroupDetailPage',
            xmRequestId: '',
        })
    },

}