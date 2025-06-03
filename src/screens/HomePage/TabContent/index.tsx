import {
  Image,
  Text,
  View,
  NativeModules,
  LayoutChangeEvent,
  StyleSheet,
  FlatList,
} from 'react-native'
import React, { memo, useEffect, useCallback } from 'react'
import { TabItem } from '../../../types/tab'
import { ScrollEventSender } from '@xmly/react-native-page-analytics'
import { xmCarUIEle } from '../../../utils/bigScreen'
import { FetchStatus } from '../../../types/fetchStatus'
import { TabContentListItem } from '../../../types/tabContent'
import ListItem from '../ListItem'
import isEqual from 'lodash.isequal'
import default_none_content from '../../../appImages/default_none_content'
import default_none_wifi from '../../../appImages/default_none_wifi'
import CommonView from '../../../components/CommonView'
import useTabs, { TabDetailItem } from '../../../models/tabs'
import { GlobalEventEmitter } from '@xmly/rn-sdk'
import { TAB_HEADER_HEIGHT, TAB_HEADER_MARGIN_BOTTOM, RECOMMEND_TAB_DATA, MY_TAB_DATA } from '../../../constants'
import { useContainerSize } from '../../../context/ContainerSizeContext'
import PullToRefresh from '../../../components/PullToRefresh'
import NativeLoadTime from '../../../specs/NativeLoadTime'
import ScrollAnalyticWrapper from '../../../components/ScrollAnalyticWrapper'

const ScrollAnalyticWapperId = 'TabContentWapper'

type Props = {
  index: number
  tab: TabItem
  tabDetail: TabDetailItem
  currentPage: number
  handleTabContentExpo: (tab: TabItem) => void
}

const TabContent = ({ index, tab, tabDetail, currentPage, handleTabContentExpo }: Props) => {
  const { containerWidth } = useContainerSize()

  const handleScroll = () => {
    ScrollEventSender.send(ScrollAnalyticWapperId, 'scroll')
  }

  const renderItem = ({ item, index }: { item: TabContentListItem<any>; index: number }) => {
    return <ListItem moduleType={item.module_type} itemData={item} tabData={tab} index={index} />
  }

  const renderEmptyView = () => {
    return (
      <CommonView
        label="暂无内容"
        renderImage={() => (
          <Image
            style={{
              width: xmCarUIEle(360),
              height: xmCarUIEle(360),
            }}
            source={default_none_content}
            resizeMode="contain"
          />
        )}
      />
    )
  }

  const renderErrorView = () => {
    return (
      <CommonView
        label="网络异常，请重试"
        renderImage={() => (
          <Image
            style={{
              width: xmCarUIEle(360),
              height: xmCarUIEle(360),
            }}
            source={default_none_wifi}
          />
        )}
      />
    )
  }

  return (
    <ScrollAnalyticWrapper id={ScrollAnalyticWapperId} viewStyle={{ width: containerWidth || 300 }}>
      <FlatList
        data={tabDetail.contentList}
        renderItem={renderItem}
        keyExtractor={(item) => `${item.title}_${item.id}`}
        onScroll={handleScroll}
        ListEmptyComponent={
          tabDetail.fetchStatus === FetchStatus.error
            ? renderErrorView
            : renderEmptyView
        }
        contentContainerStyle={styles.listContent}
      />
    </ScrollAnalyticWrapper>
  )
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: TAB_HEADER_HEIGHT + TAB_HEADER_MARGIN_BOTTOM,
  },
  emptyView: {
    marginTop: xmCarUIEle(100),
  },
})

export default memo(TabContent, isEqual)
