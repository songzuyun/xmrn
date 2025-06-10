import React, { memo } from 'react'
import { ListItemType } from '../../../types/listItem'
import BannerList from './BannerList'
import RankGroupList from './RankGroupList'
import IPList from './IPList'
import CategoryList from './CategoryList'
import ListenList from './ListenList'
import MyTabHeader from './MyTabHeader'
import MyTabUser from './MyTabUser'
import MyTabControl from './MyTabControl'
import { TabContentListItem } from '../../../types/tabContent'
import { CustomModuleType, ModuleType } from '../../../types/moduleType'
import MyTabSubscribeList from './MyTabSubscribeList'
import MyTabHistoryList from './MyTabHistoryList'
import AllCategoryList from './AllCategoryList'
import RecentListenList from './RecentListenList'
import { TabItem } from '../../../types/tab'
import PanoramicList from './PanoramicList'
import TopPageList from './TopPageList'
import ChildCategoryList from './ChildCategoryList'
import RankList from './RankList'
import isEqual from 'lodash.isequal'
import SubscribeAndHistoryList from './SubscribeAndHistoryList'
import MediaCardList from './MediaCardList'
import SceneListenList from './SceneListenList'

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
    case CustomModuleType.MODULE_TYPE_MY_TAB_HEADER:
      return ListItemType.MyTabHeader
    case CustomModuleType.MODULE_TYPE_MY_TAB_USER_DATA:
      return ListItemType.MyTabUser
    case CustomModuleType.MODULE_TYPE_MY_TAB_CONTROL_DATA:
      return ListItemType.MyTabControl
    case CustomModuleType.MODULE_TYPE_MY_TAB_SUBSCRIBE_LIST:
      return ListItemType.MyTabSubscribeList
    case CustomModuleType.MODULE_TYPE_MY_TAB_HISTORY_LIST:
      return ListItemType.MyTabHistoryList
    case CustomModuleType.MODULE_TYPE_SUBSCRIBE_AND_HISTORY:
      return ListItemType.SubscribeAndHistoryList
    case ModuleType.MODULE_TYPE_RECENT_LISTEN:
      return ListItemType.RecentListenList
    case ModuleType.MODULE_TYPE_RANK:
      return ListItemType.RankList
    case ModuleType.MODULE_TYPE_CATEGORY:
      return ListItemType.CategoryList
    case ModuleType.MODULE_TYPE_SCENE_CARD:
      return ListItemType.SceneCardList
    case ModuleType.MODULE_TYPE_SCENE_LISTEN:
      return ListItemType.SceneListenList
    case ModuleType.MODULE_TYPE_CHILD_IP:
      return ListItemType.IPList
    case ModuleType.MODULE_TYPE_TOP_PAGE:
      return ListItemType.TopPageList
    case ModuleType.MODULE_TYPE_RANK_GROUP:
      return ListItemType.RankGroupList
    case ModuleType.MODULE_TYPE_PANORAMIC_CATEGORY:
      return ListItemType.PanoramicList
    case ModuleType.MODULE_TYPE_CHILD_CATEGORY:
      return ListItemType.ChildCategoryList
    case ModuleType.MODULE_TYPE_HOME_BANNER:
      return ListItemType.BannerList

    case ModuleType.MODULE_TYPE_ALL_CATEGORY:
      return ListItemType.AllCategoryList

    default:
      return ListItemType.UnknownType
  }
}

const ListItemStrategies: {
  [key in ListItemType]: (
    props: ItemStrategiesProps<TabContentListItem<any>>,
  ) => React.ReactElement
} = {
  [ListItemType.BannerList]: (props) => <BannerList data={props.itemData} />,
  [ListItemType.RecentListenList]: (props) => (
    <RecentListenList data={props.itemData} />
  ),
  [ListItemType.ListenList]: (props) => (
    <ListenList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.RankList]: (props) => (
    <RankList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.RankGroupList]: (props) => (
    <RankGroupList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.IPList]: (props) => (
    <IPList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.CategoryList]: (props) => (
    <CategoryList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.ChildCategoryList]: (props) => (
    <ChildCategoryList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.PanoramicList]: (props) => (
    <PanoramicList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.TopPageList]: (props) => (
    <TopPageList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.MyTabHeader]: (props) => <MyTabHeader data={props.itemData} />,
  [ListItemType.MyTabUser]: (props) => <MyTabUser data={props.itemData} />,
  [ListItemType.MyTabControl]: (props) => <MyTabControl data={props.itemData} />,
  [ListItemType.MyTabSubscribeList]: (props) => (
    <MyTabSubscribeList data={props.itemData} />
  ),
  [ListItemType.MyTabHistoryList]: (props) => (
    <MyTabHistoryList data={props.itemData} />
  ),
  [ListItemType.SubscribeAndHistoryList]: (props) => (
    <SubscribeAndHistoryList data={props.itemData} />
  ),
  [ListItemType.AllCategoryList]: (props) => (
    <AllCategoryList data={props.itemData} />
  ),
  [ListItemType.SceneCardList]: (props) => (
    <MediaCardList data={props.itemData} tabData={props.tabData} />
  ),
  [ListItemType.SceneListenList]: (props) => (
    <SceneListenList data={props.itemData} />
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

export default memo(ListItem, isEqual)
