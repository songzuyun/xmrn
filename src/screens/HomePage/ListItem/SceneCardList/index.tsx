import { StyleSheet, View, Text, NativeModules, Image } from 'react-native'
import React, {
  memo,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import { Touch, FastImage } from '@xmly/rn-components'
import {
  xmUIEle,
  xmUIFont,
  xmUIHSpace,
  xmUIVSpace,
} from '../../../../utils/bigScreen'
import isEqual from 'lodash.isequal'
import { safetyToString } from '@xmly/rn-utils'
import { ListType, getItemsPerRow } from '../../../../utils/layoutUtils'
import {
  AlbumT,
  TabContentMyRecentListenList,
  MyRecentListenItemData,
} from '../../../../types/tabContent'
import ModuleHeader from '../ModuleHeader'
import { getContainerWidth } from '../../../../utils/containerSize'
import eventReport from '../../../../eventReport'
import { ThemeContext } from '../../../../context/themeContext'
import useApp from '../../../../hooks/useApp'
import album_icon_play from '../../../../appImages/album_icon_play'
import default_album_cover_light from '../../../../appImages/default_album_cover_light'
import default_album_cover_dark from '../../../../appImages/default_album_cover_dark'
import PlayStatusContext from '../../../../context/playStatusContext'
import IconFont from '../../../../components/IconFont'

type Props = {
  data: TabContentMyRecentListenList
}

// 渲染单个常听项
const ListenItem = memo(
  ({
    item,
    index,
    total,
    itemWidth,
    onPress,
    defaultBgColor,
  }: {
    item: MyRecentListenItemData
    index: number
    total: number
    itemWidth: number
    onPress: () => void
    defaultBgColor: string
  }) => {
    const theme = useContext(ThemeContext)
    const { isDarkMode } = useApp()
    const playStatus = useContext(PlayStatusContext)
    const defaultSource = isDarkMode
      ? default_album_cover_dark
      : default_album_cover_light
    const [bgColor, setBgColor] = useState(defaultBgColor)
    console.log('MyRecentListenItemData item = ', item)
  useEffect(() => {
      if (item.cover) {
        NativeModules.Image.getMainColor(item.cover)
          .then((res: { r: string; g: string; b: string; a: string }) => {
            setBgColor(`rgba(${res.r}, ${res.g}, ${res.b}, 0.4)`)
          })
          .catch(() => {
            // 使用默认颜色
          })
      }
    }, [item.cover])


  const isPlaying = playStatus.isPlaying && playStatus.mediaInfo?.track_id === item.track_id.toString()
  console.log('isPlaying = ', isPlaying)
  console.log('playStatus.mediaInfo.track_id = ', playStatus.mediaInfo?.track_id)
  console.log('item.track_id = ', item.track_id)
  return (
      <View
        style={[
          { width: itemWidth },
          index === total - 1 ? null : styles.itemMargin,
        ]}>
        <Touch activeOpacity={0.8} onPress={onPress}>
          <View style={[styles.itemWrapper, { backgroundColor: bgColor }]}>
            <View style={styles.contentContainer}>
              <FastImage
                style={styles.coverImage}
                source={item.cover ? { uri: item.cover } : defaultSource}
                imgWidth={xmUIEle(120)}
                imgHeight={xmUIEle(120)}
              />
              
              <Text
                style={[styles.title, { color: theme.item_title_color }]}
                numberOfLines={2}>
                {item.title || ''}
              </Text>

              <View style={[styles.bottomRow, { backgroundColor: isDarkMode ? 'rgba(30, 30, 31, 0.9)' : theme.bg_color || '#FFFFFF' }]}>
                <IconFont 
                  iconName={isPlaying ? 'pause' : 'play'} 
                  style={{ fontSize: xmUIFont(20), color: theme.item_title_color }}
                />
                <Text style={[styles.lastListenText, { color: theme.item_title_color }]}>{item.tag || '上次听到'}</Text>
              </View>
            </View>
          </View>
        </Touch>
      </View>
    )
  },
)

const SceneCardList = ({ data }: Props) => {
  const [itemsPerRow, setItemsPerRow] = useState(3) // 默认每行3个
  const [itemWidth, setItemWidth] = useState(0) // 计算得到的项目宽度
  const { isDarkMode } = useApp()
  const defaultBgColor = isDarkMode
    ? 'rgba(30, 30, 31, 0.5)'
    : 'rgba(240, 240, 240, 0.7)'

  useEffect(() => {
    // 组件加载时获取容器宽度并计算每行展示项数
    initLayout()
  }, [])

  const initLayout = async () => {
    try {
      const width = await getContainerWidth()
      const count = getItemsPerRow(width, ListType.Current_Listen)
      setItemsPerRow(count)
      console.log('initLayout count = ', count)
      // 计算每个项目的宽度
      const totalMargin = xmUIHSpace(32) * (count - 1) // 间距总宽度
      const containerInnerWidth = width - xmUIHSpace(52) * 2 // 容器内部宽度（减去左右边距）
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / count
      setItemWidth(calculatedItemWidth)
    } catch (error) {
      console.error('获取布局信息失败', error)
    }
  }

  const handleJumpScenePage = () => {
    if (!data || !data.module_data) {return}

    // NativeModules.Page.start(
    //   `tingcar://open?msg_type=scene&scene_title=${data.module_data.name}&scene_id=${data.module_data.id}&scene_namespace=${data.module_data.namespace}`,
    // )
    // eventReport.recommendListenListAllClick({
    //   listeningListId: safetyToString(data.module_data.scene?.id),
    //   listening_List_data: safetyToString(data.module_data.namespace),
    //   listeningTitle: safetyToString(data.module_data.name),
    // })
  }

  const handleExpo = () => {
    if (!data || !data.module_data) {return}

    // 曝光上报
    // eventReport.recommendListenListExpo({
    //   listeningListId: safetyToString(data.module_data.scene?.id),
    //   listening_List_data: safetyToString(data.module_data.namespace),
    //   listeningTitle: safetyToString(data.module_data.name),
    //   exploreType: 'commendPage',
    //   isDuplicateView: 'false',
    // })
  }

  // 处理专辑点击上报
  const handleAlbumClickEventReport = (albumId: number) => {
    if (!data || !data.module_data) {return}

    // eventReport.recommendListenListClick({
    //   contentId: safetyToString(albumId),
    //   listeningListId: safetyToString(data.module_data.scene?.id),
    //   listening_List_data: safetyToString(data.module_data.namespace),
    //   listeningTitle: safetyToString(data.module_data.name),
    // })
  }

  // 跳转到专辑页面
  const handleJumpAlbumPage = useCallback((itemData: MyRecentListenItemData) => {
    NativeModules.RNAudioPlayer.playWithAlbum(itemData.album_id, itemData.play_source || null)
    // NativeModules.Page.start(`tingcar://open?msg_type=player`);
    handleAlbumClickEventReport(itemData.album_id)
  }, [])
  
  // 渲染常听列表
  const renderListenList = () => {
    // 添加防御性检查，确保 data.module_data.items 存在
    if (!data || !data.module_data || !data.module_data.items || itemWidth === 0) {
      return null
    }
    
    const items = data.module_data.items || []
    
    // 获取当前播放状态
    const playStatus = useContext(PlayStatusContext)
    
    // 只显示一行，数量由 itemsPerRow 决定
    let displayItems = items.slice(0, itemsPerRow)
    
    // 判断当前播放信息是否需要更新到第一条
    if (playStatus.mediaInfo && playStatus.mediaInfo.kind !== 'card' && displayItems.length > 0) {
      // 创建一个新的数组，避免直接修改原始数据
      const newDisplayItems = [...displayItems]
      
      // 直接更新第一条信息
      newDisplayItems[0] = {
        ...newDisplayItems[0],
        title: playStatus.mediaInfo.title || newDisplayItems[0].title,
        cover: playStatus.mediaInfo.cover || newDisplayItems[0].cover,
        album_id: parseInt(playStatus.mediaInfo.album_id) || newDisplayItems[0].album_id,
        tag: '正在收听',
        play_source: playStatus.mediaInfo.play_source || newDisplayItems[0].play_source,
        track_id: parseInt(playStatus.mediaInfo.track_id) || newDisplayItems[0].track_id,
      }
      
      displayItems = newDisplayItems
      console.log('newDisplayItems = ', newDisplayItems[0])
    }
    
    // 确保有数据再渲染
    if (displayItems.length === 0) {
      return null
    }
    
    return (
      <View style={styles.listenList}>
        {displayItems.map((item, index) => (
          <ListenItem
            key={`listen-${item.album_id || index}-${item.tag}`}
            item={item}
            index={index}
            total={displayItems.length}
            itemWidth={itemWidth}
            onPress={() => handleJumpAlbumPage(item)}
            defaultBgColor={defaultBgColor}
          />
        ))}
      </View>
    )
  }

  return (
    <ScrollAnalyticComp
      itemKey={`SceneCardList_${data.title}_${data.id}`}
      onShow={handleExpo}>
      <View style={styles.container}>
        <ModuleHeader label={data.title} onPress={handleJumpScenePage} />
        <View style={styles.listWrapper}>{renderListenList()}</View>
      </View>
    </ScrollAnalyticComp>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrapper: {
    marginHorizontal: xmUIHSpace(52),
    marginBottom: xmUIVSpace(60),
  },
  listenList: {
    flexDirection: 'row',
  },
  itemMargin: {
    marginRight: xmUIHSpace(32),
  },
  itemWrapper: {
    borderRadius: xmUIEle(6),
    overflow: 'hidden',
    padding: xmUIEle(12),
  },
  contentContainer: {
    marginTop: xmUIEle(20),
    marginLeft: xmUIEle(24),
    position: 'relative',
    marginBottom: xmUIEle(20),
  },
  coverImage: {
    width: xmUIEle(120),
    height: xmUIEle(120),
    borderRadius: xmUIEle(6),
  },
  title: {
    fontSize: xmUIFont(24),
    marginTop: xmUIEle(12),
    paddingRight: xmUIEle(20),
    height: xmUIEle(72),
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: xmUIEle(132),
    height: xmUIEle(46),
    borderRadius: xmUIEle(100),
    paddingHorizontal: xmUIEle(12),
    marginTop: xmUIEle(8),
  },
  lastListenText: {
    fontSize: xmUIFont(20),
    marginLeft: xmUIEle(4),
  },
  playButtonWrapper: {
    padding: xmUIEle(8),
  },
  playButton: {
    width: xmUIEle(24),
    height: xmUIEle(24),
  },
})

export default memo(SceneCardList, isEqual)