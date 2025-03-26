import {
  Image,
  Text,
  View,
  NativeModules,
  LayoutChangeEvent,
  StyleSheet,
} from 'react-native'
import React, { memo, useEffect, useState } from 'react'
import { TabItem, TabType } from '../../../types/tab'
import { FlashList } from '@shopify/flash-list'
import { ScrollAnalyticWapper } from '@xmly/react-native-page-analytics'
import { xmCarUIEle, xmCarUIVSpace } from '../../../utils/bigScreen'
import { FetchStatus } from '../../../types/fetchStatus'
import { TabContentListItem } from '../../../types/tabContent'
import ListItem from '../ListItem'
import isEqual from 'lodash.isequal'
import default_none_tower from '../../../appImages/default_none_tower'
import default_none_wifi from '../../../appImages/default_none_wifi'
import CommonView from '../../../components/CommonView'
import useTabs, { TabDetailItem } from '../../../models/tabs'
import { GlobalEventEmitter } from '@xmly/rn-sdk'
import { getContainerHeight, getContainerWidth } from '../../../utils/containerSize'
import { TAB_HEADER_MARGIN_BOTTOM } from '../../../constants'

const ScrollAnalyticWapperId = 'TabContentWapper'

type Props = {
  index: number
  tab: TabItem
  tabDetail: TabDetailItem
  currentPage: number
  handleTabContentExpo: (tab: TabItem) => void
}

const TabContent = (props: Props) => {
  const { tab, tabDetail, index, currentPage, handleTabContentExpo } = props
  const isCurrent = currentPage === index
  const { fetchTabDetail } = useTabs()
  const isInit = tabDetail?.isInit || false
  const fetchStatus = tabDetail?.fetchStatus || FetchStatus.loading
  const contentList = tabDetail?.contentList || []
  const [containerHeight, setContainerHeight] = useState(0)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    const listener = GlobalEventEmitter.addListener(
      'appStateDidChange',
      handleAppStateDidChange,
    )

    return () => {
      listener.remove()
    }
  }, [currentPage])

  useEffect(() => {
    let isMounted = true;
    const fetchContainerSizes = async () => {
      const height = await getContainerHeight()
      const width = await getContainerWidth()
      console.log('width', width)
      if (isMounted) {
        setContainerHeight(height)
        setContainerWidth(width)
      }
    }
    
    fetchContainerSizes()
    
    return () => {
      isMounted = false;
    }
  }, [])

  const handleAppStateDidChange = (e: any) => {
    if (e.app_state === 'active' && isCurrent) {
      handleTabContentExpo(tab)
    }
  }

  useEffect(() => {
    let isMounted = true;
    if (
      !isInit &&
      isCurrent &&
      tab?.id &&
      tab?.tab_type !== TabType.Recommend &&
      isMounted
    ) {
      fetchTabDetail(tab.id, tab.tab_type)
    }
    
    return () => {
      isMounted = false;
    }
  }, [currentPage])

  const handleRetry = () => {
    fetchTabDetail(tab.id, tab.tab_type)
  }

  const handleContentLayout = (e: LayoutChangeEvent, _index: number) => {
    if (contentList.length > 0 && _index === 0) {
      // 详情内容绘制完成
      NativeModules.LoadTime.trace('contentRendered')
    }
  }

  const renderItem = ({
    item,
    index,
  }: {
    item: TabContentListItem<any>
    index: number
  }) => {
    return (
      <View onLayout={(e: LayoutChangeEvent) => handleContentLayout(e, index)}>
        <ListItem
          moduleType={item.module_type}
          itemData={item}
          index={index}
          tabData={tab}
        />
      </View>
    )
  }

  const renderContent = () => {
    if (!tabDetail) {
      return null
    }

    return (
      <ScrollAnalyticWapper
        id={`${ScrollAnalyticWapperId}_${props.tab.id}`}
        viewStyle={{ flex: 1 }}>
        {fetchStatus === FetchStatus.loading && (
          <View style={styles.content}>
            <Text style={{ textAlign: 'center', textAlignVertical: 'center' }}>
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
                      width: xmCarUIEle(240),
                      height: xmCarUIEle(240),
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
                      width: xmCarUIEle(240),
                      height: xmCarUIEle(240),
                    }}
                    source={default_none_tower}
                  />
                )
              }}
            />
          </View>
        )}

        {fetchStatus === FetchStatus.finished && contentList.length > 0 && (
          <FlashList
            data={contentList}
            bounces={false}
            keyExtractor={(_) => `${_.title}_${_.id}`}
            renderItem={renderItem}
            estimatedItemSize={xmCarUIEle(387)}
            getItemType={(_) => _.module_type}
            estimatedListSize={{
              width: containerWidth || 300,
              height: containerHeight || 500,
            }}
          />
        )}
      </ScrollAnalyticWapper>
    )
  }

  return (
    <View
      style={{
        height: containerHeight ? containerHeight - TAB_HEADER_MARGIN_BOTTOM : '100%',
        width: containerWidth || '100%',
        flex: containerHeight ? 0 : 1,
      }}>
      {renderContent()}
    </View>
  )
}

export default memo(TabContent, isEqual)

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
