import React from 'react'
import { ListItemType } from '../../../types/listItem'
import BannerList from './BannerList'
import GuessLikeList from './GuessLikeList'
import RankList from './RankList'
import IPList from './IPList'
import CategoryList from './CategoryList'
import ListenList from './ListenList'
import AlbumOrTrackList from './AlbumOrTrackList'
import MyTabHeader from './MyTabHeader'
import { TabContentListItem } from '../../../types/tabContent'
import { CustomModuleType, ModuleType } from '../../../types/moduleType'
import MyTabSubscribeList from './MyTabSubscribeList'
import MyTabHistoryList from './MyTabHistoryList'
import AllCategoryList from './AllCategoryList'
import RecentListenList from './RecentListenList'
import { TabItem } from '../../../types/tab'

type Props = {
  moduleType: number
  index: number
  itemData: TabContentListItem<any>
  tabData: TabItem
}

type ItemStrategiesProps<T> = {
  type: ListItemType
  itemData: T
  tabData: TabItem
}

const getListItemType = (type: number) => {
  switch (type) {
    case ModuleType.MODULE_TYPE_HOME_BANNER:
      return ListItemType.BannerList
    case ModuleType.MODULE_TYPE_RANK_GROUP:
      return ListItemType.RankList
    // case ModuleType.MODULE_TYPE_GUESS_LIKE:
    //   return ListItemType.GuessLikeList
    case ModuleType.MODULE_TYPE_RECENT_LISTEN:
      return ListItemType.RecentListenList
    case ModuleType.MODULE_TYPE_SCENE_CARD:
      return ListItemType.ListenList
    case ModuleType.MODULE_TYPE_RANK:
    case ModuleType.MODULE_TYPE_PANORAMIC_ALBUMS:
    case ModuleType.MODULE_TYPE_PANORAMIC_TRY_OUT:
      return ListItemType.AlbumOrTrackList
    case ModuleType.MODULE_TYPE_CHILD_IP:
      return ListItemType.IPList
    case ModuleType.MODULE_TYPE_TOP_PAGE:
    case ModuleType.MODULE_TYPE_CATEGORY:
    case ModuleType.MODULE_TYPE_MASTER:
    case ModuleType.MODULE_TYPE_PANORAMIC_CATEGORY:
      return ListItemType.CategoryList
    case CustomModuleType.MODULE_TYPE_MY_TAB_HEADER:
      return ListItemType.MyTabHeader
    case CustomModuleType.MODULE_TYPE_MY_TAB_SUBSCRIBE_LIST:
      return ListItemType.MyTabSubscribeList
    case CustomModuleType.MODULE_TYPE_MY_TAB_HISTORY_LIST:
      return ListItemType.MyTabHistoryList
    case ModuleType.MODULE_TYPE_ALL_CATEGORY:
      return ListItemType.AllCategoryList
    default:
      return ListItemType.UnknownType
  }
}

const ListItemStrategies: {
  [key in ListItemType]: (
    props: ItemStrategiesProps<TabContentListItem<any>>,
  ) => JSX.Element
} = {
  [ListItemType.BannerList]: (props) => <BannerList data={props.itemData} />,
  // [ListItemType.GuessLikeList]: (props) => (
  //   <GuessLikeList data={props.itemData} tabData={props.tabData} />
  // ),
  [ListItemType.RecentListenList]: (props) => (
    <RecentListenList data={props.itemData} />
  ),
  [ListItemType.ListenList]: (props) => (
    <ListenList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.AlbumOrTrackList]: (props) => (
    <AlbumOrTrackList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.RankList]: (props) => (
    <RankList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.IPList]: (props) => (
    <IPList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.CategoryList]: (props) => (
    <CategoryList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.MyTabHeader]: (props) => <MyTabHeader data={props.itemData} />,
  [ListItemType.MyTabSubscribeList]: (props) => (
    <MyTabSubscribeList data={props.itemData} />
  ),
  [ListItemType.MyTabHistoryList]: (props) => (
    <MyTabHistoryList data={props.itemData} />
  ),
  [ListItemType.AllCategoryList]: (props) => (
    <AllCategoryList data={props.itemData} />
  ),
  [ListItemType.UnknownType]: () => <></>,
}

const ListItem = (props: Props) => {
  const ListItemStrategy = ListItemStrategies[getListItemType(props.moduleType)]
  if (ListItemStrategy) {
    return ListItemStrategy({
      type: getListItemType(props.moduleType),
      itemData: props.itemData,
      tabData: props.tabData,
    })
  }
  return null
}

export default ListItem
