import { Image, NativeModules, StyleSheet, View, LayoutChangeEvent } from 'react-native'
import React, { memo, useContext, useState } from 'react'
import { AlbumT, TabContentListItem, TrackT } from '../../../../types/tabContent'
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import CommonView from '../../../../components/CommonView'
import eventReport from '../../../../eventReport'
import eventNewReport from '../../../../eventReport/eventNewReport'
import { safetyToString } from '@xmly/rn-utils'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import { Touch } from '@xmly/rn-components'
import isEqual from 'lodash.isequal'
import icon_header_arrow from '../../../../appImages/icon_header_arrow'
import { ThemeContext } from '../../../../context/themeContext'
import { MediaPreviewCard } from '../../../../components/MediaPreviewCard'
import GlobalText from '../../../../components/GlobalText'
import { useNavigation } from '@react-navigation/native'
import useRNImage from '../../../../hooks/useRNImage'
import useApp from '../../../../hooks/useApp'
import NativeRNAudioPlayer from '../../../../specs/NativeRNAudioPlayer'
import NativePage from '../../../../specs/NativePage'
import { RootNavigationProps } from '../../../../routes/type'

type Props = {
  data: TabContentListItem<any>
}

type ModuleTitleProps = {
  title: string;
  onPress: () => void;
}

const ModuleTitle = ({ title, onPress }: ModuleTitleProps) => {
  const theme = useContext(ThemeContext)

  return (
    <View style={styles.moduleHeader}>
      <View
        // onPress={onPress}
        style={styles.titleContainer}
        accessible={true}
        accessibilityLabel={title}
        accessibilityRole="button">
        <GlobalText
          style={[
            styles.moduleTitle,
            { color: theme.module_title_color }
          ]}
        >{title}</GlobalText>
        <View style={styles.iconContainer}>
          <Image style={styles.iconArrow} source={icon_header_arrow} />
        </View>
      </View>
    </View>
  )
}

const SubscribeAndHistoryList = ({ data }: Props) => {
  const theme = useContext(ThemeContext)
  const navigation = useNavigation<RootNavigationProps>()
  const [itemsToShow, setItemsToShow] = useState(3) // 默认显示3个
  const themeImages = useRNImage()
  const { userInfo } = useApp()
  // 处理容器布局变化，获取实际宽度
  const handleContainerLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout
    // 根据公式计算显示的item数量：(控件宽度-32)/198，向下取整
    const itemCount = Math.floor((width - xmCarUIHSpace(32)) / xmCarUIHSpace(198))
    console.log('width', width)
    console.log('itemCount', itemCount)
    setItemsToShow(Math.max(1, itemCount)) // 至少显示1个
  }

  const handleJumpSubscribePage = () => {
    // eventReport.myPageSubscriptionAllClick()
    eventNewReport.myPageSubscriptionAllClick()
    if (!userInfo.detailInfo?.isLogin) {
      NativePage.start(
        `tingcar://open?msg_type=login`,
      )
      return
    }
    navigation.navigate('SubscribePage', { title: '我的订阅' })
  }

  const handleJumpHistoryPage = () => {
    console.log('handleJumpHistoryPage')
    // eventReport.myPageHistoryAllClick()
    eventNewReport.myPageHistoryAllClick()
    if (!userInfo.detailInfo?.isLogin) {
      NativePage.start(
        `tingcar://open?msg_type=login`,
      )
      return
    }
    navigation.navigate('PlayHistoryPage', { title: '历史播放' })

  }

  const handleSubscribeExpo = () => {
    eventReport.myPageSubscriptionListExpo()
  }

  const handleHistoryExpo = () => {
    eventReport.myPageHistoryListExpo()
  }

  const handleAlbumClick = (album: AlbumT) => {
    // eventReport.myPageSubscriptionItemClick({
    //   albumId: safetyToString(album.album_id),
    // })
    eventNewReport.myPageSubscriptionItemClick({
      albumId: safetyToString(album.album_id), albumName: album.title
    })
    console.log('handleAlbumClick album = ', JSON.stringify(album))
    navigation.navigate('AlbumDetailPage', {
      title: album.title,
      albumId: Number(album.album_id),
    })
  }

  const handleTrackClick = (track: TrackT) => {
    // eventReport.myPageHistoryItemClick({ trackId: safetyToString(track.track_id) })
    eventNewReport.myPageHistoryItemClick({ trackId: safetyToString(track.track_id), trackName: track.title })
    // NativeRNAudioPlayer.playWithAlbum(track.album_id.toString(), track.play_source || null)
    // navigation.navigate('PlayPage', { albumId: track.album_id.toString(),from: '播放历史' })
    navigation.navigate('AlbumDetailPage', {
      title: '',
      albumId: track.album_id
    })
  }

  // 获取订阅数据，确保数据结构完整性
  const subscribeData = data?.module_data?.subscribe || { title: '我的订阅', item_list: [] }
  // 确保item_list存在
  if (!subscribeData.item_list) {
    subscribeData.item_list = [];
  }

  // 获取历史数据，确保数据结构完整性
  const historyData = data?.module_data?.history || { title: '播放历史', item_list: [] }
  // 确保item_list存在
  if (!historyData.item_list) {
    historyData.item_list = [];
  }

  // 过滤有效的历史数据项
  const validHistoryItems = historyData.item_list.filter((item: any) => item && item.album)

  return (
    <ScrollAnalyticComp
      itemKey={`SubscribeAndHistoryList_${data.id}`}
      onShow={() => {
        handleSubscribeExpo()
        handleHistoryExpo()
      }}>
      <View style={styles.container}>
        <View style={styles.row}>
          {/* 历史模块 */}
          <Touch
            style={styles.moduleContainer}
            onPress={() => {
              // 点击跳转到历史页面
              handleJumpHistoryPage();
              // 埋点上报
              // eventReport.myPageHistoryClick();
            }}
            accessible={true}
            accessibilityLabel={historyData.title}
            accessibilityRole="button">
            <View
              style={[styles.moduleContainer, { backgroundColor: theme.my_tab_info_bg_color }]}
              onLayout={handleContainerLayout}
            >
              <ModuleTitle title={historyData.title} onPress={() => { }} />
              <View style={styles.listWrapper}>
                {validHistoryItems.length > 0 ? (
                  validHistoryItems
                    .slice(0, Math.min(itemsToShow, validHistoryItems.length))
                    .map((item: any, index: number) => {
                      const imageUrl = item?.album?.img || ''
                      return (
                        <View key={item?.album?.album_id || index} style={styles.albumItemContainer}>
                          <MediaPreviewCard
                            imageUrl={imageUrl}
                            title={item?.album?.title || ''}
                            playerId={String(item?.album?.album_id || '')}
                            onPress={() => item?.track && handleTrackClick(item.track)}
                          />
                        </View>
                      )
                    })
                ) : (
                  <View style={{ flex: 1 }}>
                    <CommonView
                      label='暂无听书数据'
                      renderImage={() => {
                        return (
                          <Image
                            style={{
                              width: xmCarUIEle(180),
                              height: xmCarUIEle(180),
                            }}
                            source={themeImages.default_none_content}
                          />
                        )
                      }}
                    />
                  </View>
                )}
              </View>
            </View>
          </Touch>
          <View style={styles.spacer} />
          {/* 订阅模块 */}
          <Touch
            style={styles.moduleContainer}
            onPress={() => {
              // 点击跳转到历史页面
              handleJumpSubscribePage();
              // 埋点上报
              // eventReport.myPageHistoryClick();
            }}
            accessible={true}
            accessibilityLabel={historyData.title}
            accessibilityRole="button">
            <View
              style={[styles.moduleContainer, { backgroundColor: theme.my_tab_info_bg_color }]}
              onLayout={handleContainerLayout}
            >
              <ModuleTitle title={subscribeData.title} onPress={() => { }} />
              <View style={styles.listWrapper}>
                {subscribeData.item_list.length > 0 ? (
                  subscribeData.item_list.slice(0, Math.min(itemsToShow, subscribeData.item_list.length)).map((item: any, index: number) => {
                    if (!item) return null;
                    const album = item as AlbumT
                    const imageUrl = album?.img || ''
                    return (
                      <View key={album?.album_id || index} style={styles.albumItemContainer}>
                        <MediaPreviewCard
                          imageUrl={imageUrl}
                          title={album?.title || ''}
                          playerId={String(album?.album_id || '')}
                          onPress={() => album && handleAlbumClick(album)}
                        />
                      </View>
                    )
                  })
                ) : (
                  <View style={{ flex: 1 }}>
                    <CommonView
                      label='暂无订阅数据'
                      renderImage={() => {
                        return (
                          <Image
                            style={{
                              width: xmCarUIEle(180),
                              height: xmCarUIEle(180),
                            }}
                            source={themeImages.default_none_content}
                          />
                        )
                      }}
                    />
                  </View>
                )}
              </View>
            </View>
          </Touch>
        </View>
      </View>
    </ScrollAnalyticComp>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: xmCarUIHSpace(52),
    marginBottom: xmCarUIVSpace(48),
  },
  row: {
    flexDirection: 'row',
    height: xmCarUIVSpace(364)
  },
  moduleContainer: {
    flex: 1,
    borderRadius: xmCarUIEle(6),
  },
  moduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    height: xmCarUIEle(88),
    paddingHorizontal: xmCarUIHSpace(32),
    // paddingVertical: xmCarUIVSpace(32),
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleTitle: {
    fontSize: xmCarUIFont(32),
    fontWeight: '500',
    lineHeight: xmCarUIFont(38),
    letterSpacing: 0,
    marginRight: xmCarUIHSpace(10),
    textAlignVertical: 'center',
  },
  iconContainer: {
    height: xmCarUIFont(38), // 与文本的lineHeight相同
    justifyContent: 'center',
    alignItems: 'center',
    display: 'flex',
  },
  iconArrow: {
    width: xmCarUIEle(16),
    height: xmCarUIEle(32),
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  labelMore: {
    fontSize: xmCarUIFont(24),
    color: '#777777',
  },
  listWrapper: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'nowrap',
    paddingBottom: xmCarUIVSpace(32),
  },
  albumItemContainer: {
    marginHorizontal: xmCarUIHSpace(16),
  },
  spacer: {
    width: xmCarUIHSpace(32),
  },
})

export default memo(SubscribeAndHistoryList, isEqual)
