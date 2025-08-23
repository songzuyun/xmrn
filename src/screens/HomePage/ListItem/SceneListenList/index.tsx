import { StyleSheet, View, Text, NativeModules, Image } from 'react-native'
import React, {
  memo,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  useMemo,
} from 'react'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import { Touch, FastImage } from '@xmly/rn-components'
import LinearGradient from 'react-native-linear-gradient'
import {
  xmCarUIEle,
  xmCarUIFont,
  xmCarUIHSpace,
  xmCarUIVSpace,
} from '../../../../utils/bigScreen'
import isEqual from 'lodash.isequal'
import { safetyToString } from '@xmly/rn-utils'
import { ListType, getItemsPerRow } from '../../../../utils/layoutUtils'
import {
  TabContentMyRecentListenList,
  MyRecentListenItemData,
} from '../../../../types/tabContent'
import ModuleHeader from '../ModuleHeader'
import eventReport from '../../../../eventReport'
import eventNewReport from '../../../../eventReport/eventNewReport'
import { ThemeContext } from '../../../../context/themeContext'
import useApp from '../../../../hooks/useApp'
import album_icon_play from '../../../../appImages/album_icon_play'
import scene_listen_mask from '../../../../appImages/scene_listen_mask'
import PlayStatusContext, { PlaybackState } from '../../../../context/playStatusContext'
import IconFont from '../../../../components/IconFont'
import { getItemBackgroundColor } from '../../../../utils'
import { ItemType } from '../../../../utils/getItemBackgroundColor'
import { useContainerSize } from '../../../../context/ContainerSizeContext'
import GlobalText from '../../../../components/GlobalText'
import MediaTypes from '../../../../constants/mediaTypes'
import { useNavigation } from '@react-navigation/native'
import { IconMap } from '../../../../constants/iconMap'
import useRNImage from '../../../../hooks/useRNImage'
import NativeRNAudioPlayer from '../../../../specs/NativeRNAudioPlayer'
import { RootNavigationProps } from '../../../../routes/type'
import { getHistoryRecord } from "../../../../services/api";
import { LIST_LENGTH } from "../../../../constants";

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
    data,
  }: {
    item: MyRecentListenItemData
    index: number
    total: number
    itemWidth: number
    onPress: () => void
    defaultBgColor: string
    data: TabContentMyRecentListenList
  }) => {
    const theme = useContext(ThemeContext)
    const { isDarkMode } = useApp()
    const playStatus = useContext(PlayStatusContext)
    const isMounted = useRef(true) // 添加引用跟踪组件挂载状态
    const { default_album_cover: defaultSource } = useRNImage()

    // 修改状态变量，存储渐变需要的颜色值
    const [gradientColors, setGradientColors] = useState({
      topLeft: defaultBgColor,
      bottomRight: defaultBgColor
    })

    // 添加状态管理isPlaying和trackId
    const [isPlaying, setIsPlaying] = useState(false)
    const [trackId, setTrackId] = useState<string>('')

    // 组件卸载时清理
    useEffect(() => {
      return () => {
        isMounted.current = false // 在组件卸载时标记
      }
    }, [])

    // 监听item.track_id的变化，更新trackId状态
    useEffect(() => {
      if (item.track_id) {
        setTrackId(item.track_id.toString())
      }
    }, [item.track_id])

    // 监听播放状态和媒体信息变化，更新isPlaying状态
    useEffect(() => {
      console.log('playStatus.mediaInfo?.track_id = ', playStatus.mediaInfo?.track_id)
      console.log('trackId = ', trackId)
      if (!isMounted.current) return // 如果组件已卸载则不再更新状态

      if (playStatus.mediaInfo?.track_id !== trackId) {
        // 当track_id不匹配时，设置为非播放状态
        if (isPlaying) {
          setIsPlaying(false)
        }
      } else {
        console.log('playStatus.state = ', playStatus.state)
        console.log('isPlaying = ', isPlaying)
        // 当track_id匹配时，根据播放状态设置isPlaying
        if (playStatus.state === PlaybackState.STATE_PLAYING && !isPlaying) {
          setIsPlaying(true)
        } else if (playStatus.state === PlaybackState.STATE_PAUSED && isPlaying) {
          setIsPlaying(false)
        }
      }
    }, [playStatus.state, playStatus.mediaInfo?.track_id, trackId, isPlaying])

    useEffect(() => {
      if (!item.cover) return

      let isActive = true // 本地变量跟踪当前effect是否仍然有效

      // 使用getItemBackgroundColor替代原来的方法，与BannerItem保持一致
      getItemBackgroundColor(item.cover, ItemType.ListenItem)
        .then((res) => {
          // 检查组件是否仍然挂载且当前effect是否仍有效
          if (isMounted.current && isActive) {
            // 设置透明度为0.1
            setGradientColors({
              topLeft: res.topLeft,
              bottomRight: res.bottomRight
            })
          }
        })
        .catch(() => {
          // 使用默认颜色
        })

      return () => {
        // 清理函数：标记当前effect不再有效
        isActive = false
      }
    }, [item.cover, defaultBgColor])

    // console.log('ListenItem item = ', JSON.stringify(item))

    const handleExpo = () => {
      eventNewReport.recommendPageItemExpo({ cardId: safetyToString(data.id), cardName: data.title, trackId: safetyToString(item.track_id), trackName: item.title })
    }

    return (
      <View
        onLayout={handleExpo}
        style={[
          { width: itemWidth },
          index === total - 1 ? null : styles.itemMargin,
        ]}>
        <Touch activeOpacity={0.8} onPress={onPress}>
          <View style={styles.itemWrapper}>
            {/* 使用LinearGradient替换背景色 */}
            <LinearGradient
              colors={[gradientColors.topLeft, gradientColors.bottomRight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientBackground}
            >
              <View style={styles.contentContainer}>
                {/* 遮罩图片 - 放在封面后面 */}
                <Image
                  style={styles.listenMask}
                  source={scene_listen_mask}
                  resizeMode="cover"
                />

                <FastImage
                  style={styles.coverImage}
                  source={item.cover ? { uri: item.cover } : defaultSource}
                />

                <GlobalText
                  style={[styles.title, { color: theme.titleColor }]}
                  numberOfLines={2}>
                  {item.title || ''}
                </GlobalText>

                <View style={[styles.bottomRow, { backgroundColor: theme.scene_listen_item_bg_color || '#FFFFFF' }]}>
                  <View style={styles.iconContainer}>
                    <IconFont
                      iconName={isPlaying ? IconMap.pause : IconMap.play}
                      style={[styles.playIcon, { color: theme.item_title_color }]}
                    />
                  </View>
                  <Text style={[styles.lastListenText, { color: theme.item_title_color }]}>
                    {item.tag || '上次听到'}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>
        </Touch>
      </View>
    )
  },
  // 添加自定义的比较函数，优化重新渲染逻辑
  (prevProps, nextProps) => {
    // 只有在关键属性变化时才重新渲染
    return (
      prevProps.item.track_id === nextProps.item.track_id &&
      prevProps.item.title === nextProps.item.title &&
      prevProps.item.cover === nextProps.item.cover &&
      prevProps.item.tag === nextProps.item.tag &&
      prevProps.itemWidth === nextProps.itemWidth &&
      prevProps.index === nextProps.index
    )
  }
)

const SceneListenList = ({ data }: Props) => {
  const [itemsPerRow, setItemsPerRow] = useState(3) // 默认每行3个
  const [itemWidth, setItemWidth] = useState(0) // 计算得到的项目宽度
  const [currentAlbumCover, setCurrentAlbumCover] = useState<string | null>(null) // 添加状态变量存储当前专辑封面
  const [forceUpdate, setForceUpdate] = useState(0) // 添加强制刷新状态
  const [albumCovers, setAlbumCovers] = useState<{ [key: string]: string }>({}) // 保存专辑ID和封面的映射
  const [list, setList] = useState([]); // 历史播放记录
  const { isDarkMode } = useApp()
  const { default_album_cover: defaultSource } = useRNImage()
  const defaultBgColor = isDarkMode
    ? 'rgba(30, 30, 31, 0.5)'
    : 'rgba(240, 240, 240, 0.7)'
  const playStatus = useContext(PlayStatusContext)
  const { containerWidth, isLoading } = useContainerSize()
  const navigation = useNavigation<RootNavigationProps>()

  useEffect(() => {
    // 请求历史播放数据（模板里没有给）
    fetchHistoryData()
  }, [])

  // 新增useEffect，监听album_id变化并获取封面
  useEffect(() => {
    const albumId = playStatus.mediaInfo?.album_id
    if (!albumId) {
      return
    }
    console.log('获取专辑封面，album_id =', albumId)
    console.log('专辑title = ', playStatus.mediaInfo?.title)
    console.log('专辑kind = ', playStatus.mediaId)
    const getCurrentAlbumCover = async () => {
      try {
        const initialStatus = await NativeRNAudioPlayer.getCurrentAlbumCover()
        console.log('initialStatus = ', initialStatus)
        // 判断initialStatus是否存在，以及是否包含cover属性
        if (initialStatus && typeof initialStatus === 'object' && initialStatus.cover) {
          console.log('获取专辑封面成功:', initialStatus.cover)
          // 确保album_id没有变化再更新封面
          if (playStatus.mediaInfo?.album_id === albumId) {
            // 同时更新两个状态
            setCurrentAlbumCover(initialStatus.cover)
            setAlbumCovers(prev => ({
              ...prev,
              [albumId]: initialStatus.cover
            }))
            // 获取到新封面后，强制更新组件
            setForceUpdate(prev => prev + 1)
          }
        }
      } catch (error) {
        console.log('获取专辑封面失败:', error)
      }
    }
    getCurrentAlbumCover()
  }, [playStatus.mediaInfo?.album_id])

  useEffect(() => {
    if (!isLoading && containerWidth) {
      // 直接使用containerWidth计算布局
      const count = getItemsPerRow(containerWidth, ListType.Current_Listen)
      setItemsPerRow(count)
      console.log('initLayout count = ', count)
      // 计算每个项目的宽度
      const totalMargin = xmCarUIHSpace(32) * (count - 1) // 间距总宽度
      const containerInnerWidth = containerWidth - xmCarUIHSpace(52) * 2 // 容器内部宽度（减去左右边距）
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / count
      setItemWidth(calculatedItemWidth)
    }
  }, [containerWidth, isLoading])

  // 请求历史播放数据
  const fetchHistoryData = async () => {
    const res = await getHistoryRecord({ page: 1, limit: LIST_LENGTH })
    const formatRes = res.data && res.data.map((item: any) => {
      return {
        ...item,
        album_id: item?.album?.album_id,
        album_title: item?.album?.title,
        track_id: item?.track?.track_id,
        title: item?.track?.title,
        cover: item?.track?.img,
      }
    })
    setList(formatRes)
  }

  const handleExpo = () => {
    if (!data || !data.module_data) { return }

    // 曝光上报
    // eventReport.recommendListenListExpo({
    //   listeningListId: safetyToString(data.module_data.scene?.id),
    //   listening_List_data: safetyToString(data.module_data.namespace),
    //   listeningTitle: safetyToString(data.module_data.name),
    //   exploreType: 'commendPage',
    //   isDuplicateView: 'false',
    // })

    eventNewReport.recommendPageCardExpo({ cardId: safetyToString(data.id), cardName: data.title })
  }

  // 处理专辑点击上报
  const handleAlbumClickEventReport = (albumId: number) => {
    if (!data || !data.module_data) { return }

    // eventReport.recommendListenListClick({
    //   contentId: safetyToString(albumId),
    //   listeningListId: safetyToString(data.module_data.scene?.id),
    //   listening_List_data: safetyToString(data.module_data.namespace),
    //   listeningTitle: safetyToString(data.module_data.name),
    // })
  }

  // 跳转到专辑页面
  const handleJumpAlbumPage = useCallback((index: number, itemData: MyRecentListenItemData) => {
    // eventReport.myListenClick({
    //   trackId: safetyToString(itemData.track_id),
    //   trackName: safetyToString(itemData.title),
    //   albumId: safetyToString(itemData.album_id),
    //   albumName: '未下发或未定义',
    //   playType: '未下发或未定义',
    //   rec_con: index === 0 ? '正在收听' : '上次收听',
    //   positionNew: index.toString(),
    // })
    eventNewReport.recommendPageItemClick({ cardId: safetyToString(data.id), cardName: data.title, trackId: safetyToString(itemData.track_id), trackName: itemData.title })

    // NativeRNAudioPlayer.playWithAlbum(itemData.album_id.toString(), itemData.play_source || null)
    // navigation.navigate('PlayPage', { albumId: itemData.album_id.toString(), from: '我的收听' })
    navigation.navigate('AlbumDetailPage', {
      title: '',
      albumId: itemData.album_id
    })
    handleAlbumClickEventReport(itemData.album_id)
  }, [])

  // 渲染常听列表的函数
  const renderListenList = useCallback(() => {
    // // 基本防御检查，注意items使用时必须已定义
    // if (!data?.module_data?.items || itemWidth === 0) {
    //   return null
    // }

    // const items = data.module_data.items || []
    // if (items.length === 0) {
    //   return null
    // }

    // 基本防御检查，注意items使用时必须已定义
    if (!data || list.length === 0 || itemWidth === 0) {
      return null
    }
    const items = list as any
    // 只显示一行，数量由 itemsPerRow 决定
    let displayItems = items.slice(0, itemsPerRow)
    const newDisplayItems = [...displayItems]

    if (playStatus.mediaInfo && playStatus.mediaInfo.kind !== MediaTypes.TYPE_CARD && displayItems.length > 0) {
      // 获取当前播放的专辑ID
      const currentPlayingAlbumId = parseInt(playStatus.mediaInfo.album_id ?? "0")
      const albumIdStr = currentPlayingAlbumId.toString()

      if (currentPlayingAlbumId > 0) {
        // 查找当前播放的专辑是否在列表中
        const foundIndex = newDisplayItems.findIndex(item => item.album_id === currentPlayingAlbumId)

        if (foundIndex >= 0) {
          // 如果找到了，将该项移动到第一位
          const foundItem = newDisplayItems.splice(foundIndex, 1)[0]
          // 更新为最新的播放信息
          foundItem.title = playStatus.mediaInfo.title || foundItem.title
          // 优先使用专辑ID对应的封面
          foundItem.cover = albumCovers[albumIdStr] || currentAlbumCover || playStatus.mediaInfo.cover || foundItem.cover
          foundItem.tag = '正在收听'
          foundItem.play_source = playStatus.mediaInfo.play_source || foundItem.play_source
          foundItem.track_id = parseInt(playStatus.mediaInfo.track_id) || foundItem.track_id

          // 将更新后的项放在首位
          newDisplayItems.unshift(foundItem)
        } else {
          // 如果未找到，使用当前播放信息创建新项并放在首位
          console.log('currentAlbumCover = ', currentAlbumCover)
          console.log('albumCovers = ', JSON.stringify(albumCovers))

          // 先在日志中输出两个封面，看是否一致
          if (currentAlbumCover && playStatus.mediaInfo.cover) {
            console.log('对比封面：')
            console.log('currentAlbumCover = ', currentAlbumCover)
            console.log('playStatus.mediaInfo.cover = ', playStatus.mediaInfo.cover)
            console.log('albumCovers中的封面 = ', albumCovers[albumIdStr])
          }

          // 创建新项
          const newItem: MyRecentListenItemData = {
            album_id: currentPlayingAlbumId,
            title: playStatus.mediaInfo.title || '',
            // 使用专辑ID对应的封面
            cover: albumCovers[albumIdStr] || currentAlbumCover || '',
            tag: '正在收听',
            play_source: playStatus.mediaInfo.play_source || '',
            track_id: parseInt(playStatus.mediaInfo.track_id) || 0,
            continuity: 0,
            kind: playStatus.mediaInfo.kind || ''
          }

          // 确保列表不超过指定的每行数量
          if (newDisplayItems.length >= itemsPerRow) {
            newDisplayItems.pop() // 移除最后一项
          }

          // 将新项放在首位
          newDisplayItems.unshift(newItem)
        }
      }

      // 从索引1开始遍历（保留第一项），将所有"正在收听"标签改为"上次收听"
      for (let i = 1; i < newDisplayItems.length; i++) {
        if (newDisplayItems[i].tag === '正在收听') {
          newDisplayItems[i].tag = '上次收听'
        }
      }
      // console.log('-----newDisplayItems', newDisplayItems);
    }

    // 确保有数据再渲染
    if (newDisplayItems.length === 0) {
      return null
    }

    return (
      <View style={styles.listenList}>
        {newDisplayItems.map((item, index) => (
          <ListenItem
            key={`listen-${item.album_id || index}-${item.tag}-${forceUpdate}-${item.cover}`}
            item={item}
            index={index}
            total={newDisplayItems.length}
            itemWidth={itemWidth}
            onPress={() => handleJumpAlbumPage(index, item)}
            defaultBgColor={defaultBgColor}
            data={data}
          />
        ))}
      </View>
    )
  }, [data, list, itemWidth, itemsPerRow, currentAlbumCover, albumCovers, playStatus.mediaInfo, handleJumpAlbumPage, defaultBgColor, forceUpdate])

  // // 基础检查 - 若不满足基本条件则直接返回null
  // if (!data || !data.module_data || !data.module_data.items || itemWidth === 0) {
  //   return null
  // }

  // if (data.module_data.items.length === 0) {
  //   return null
  // }

  // 基础检查 - 若不满足基本条件则直接返回null
  if (!data || list.length === 0 || itemWidth === 0) {
    return null
  }

  // 获取列表内容 - 这里不再使用useMemo，因为renderListenList已经使用useCallback缓存
  const listenListContent = renderListenList()

  // 如果列表内容为空，整个组件不渲染
  if (!listenListContent) {
    return null
  }

  return (
    <ScrollAnalyticComp
      itemKey={`SceneCardList_${data.title}_${data.id}`}
      onShow={handleExpo}>
      <View style={styles.container}>
        <ModuleHeader label={data.title} />
        <View style={styles.listWrapper}>{listenListContent}</View>
      </View>
    </ScrollAnalyticComp>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrapper: {
    marginHorizontal: xmCarUIHSpace(52),
    marginBottom: xmCarUIVSpace(60),
  },
  listenList: {
    flexDirection: 'row',
  },
  itemMargin: {
    marginRight: xmCarUIHSpace(32),
  },
  itemWrapper: {
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
    height: xmCarUIEle(310),
  },
  gradientBackground: {
    width: '100%',
    height: '100%',
    // padding: xmCarUIEle(12),
  },
  contentContainer: {
    marginTop: xmCarUIEle(20),
    marginLeft: xmCarUIEle(24),
    position: 'relative',
    marginBottom: xmCarUIEle(20),
  },
  listenMask: {
    position: 'absolute',
    left: xmCarUIEle(-24),
    top: xmCarUIEle(76),
    width: xmCarUIEle(200),
    height: xmCarUIEle(56),
    zIndex: 1,
  },
  coverImage: {
    width: xmCarUIEle(120),
    height: xmCarUIEle(120),
    borderRadius: xmCarUIEle(6),
    position: 'relative',
    zIndex: 2,
  },
  title: {
    fontSize: xmCarUIFont(28),
    marginTop: xmCarUIEle(12),
    paddingRight: xmCarUIEle(20),
    height: xmCarUIEle(80),
    lineHeight: xmCarUIFont(34),
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: xmCarUIEle(50),
    borderRadius: xmCarUIEle(100),
    marginTop: xmCarUIEle(8),
    paddingHorizontal: xmCarUIEle(16), // 整体左右内边距
    alignSelf: 'flex-start', // 让宽度自适应内容
  },
  iconContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    fontSize: xmCarUIFont(20),
    marginRight: xmCarUIEle(4),
    lineHeight: xmCarUIFont(24),
  },
  lastListenText: {
    fontSize: xmCarUIFont(24),
    alignSelf: 'center',
  },
  playButtonWrapper: {
    padding: xmCarUIEle(8),
  },
  playButton: {
    width: xmCarUIEle(24),
    height: xmCarUIEle(24),
  },
})

export default memo(SceneListenList, isEqual)