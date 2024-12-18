import React from 'react'
import { ListItemType } from '../../../types/listItem'
import BannerList from './BannerList'
import ModuleHeader from './ModuleHeader'
import AlbumList from './AlbumList'
import RankList from './RankList'
import SubRankList from './SubRankList'
import IPList from './IPList'
import CategoryList from './CategoryList'
import MyPageHeader from './MyPageHeader'

type Props = {
  type: ListItemType
  index: number
  itemData: any
}

type ItemStrategiesProps<T> = {
  type: ListItemType
  itemData: T
}

const ListItemStrategies: {
  [key in ListItemType]: (props: ItemStrategiesProps<any>) => JSX.Element
} = {
  [ListItemType.BannerList]: (props) => <BannerList data={props.itemData} />,
  [ListItemType.ModuleHeader]: (props) => (
    <ModuleHeader data={props.itemData} />
  ),
  [ListItemType.AlbumList]: (props) => <AlbumList data={props.itemData} />,
  [ListItemType.RankList]: (props) => <RankList data={props.itemData} />,
  [ListItemType.SubRankList]: (props) => <SubRankList data={props.itemData} />,
  [ListItemType.IPList]: (props) => <IPList data={props.itemData} />,
  [ListItemType.CategoryList]: (props) => (
    <CategoryList data={props.itemData} />
  ),
  [ListItemType.MyPageHeader]: (props) => (
    <MyPageHeader data={props.itemData} />
  ),
}

const ListItem = (props: Props) => {
  const ListItemStrategy = ListItemStrategies[props.type]
  return ListItemStrategy({ type: props.type, itemData: props.itemData })
}

export default ListItem
