import React, { memo, useState, useCallback, useEffect } from 'react'
import { View, Text, StyleSheet, Modal, FlatList, NativeModules } from 'react-native'
import { Touch } from '@xmly/rn-components'
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIVSpace } from '../../../utils/bigScreen'
import IconFont from '../../../components/IconFont'
import { ThemeContext } from '../../../context/themeContext'
import PlayListManager from './PlayListManager'
import { IconMap } from '../../../constants/iconMap'
import NativeRNAudioPlayer from '../../../specs/NativeRNAudioPlayer'


interface MediaItem {
  id: number
  title: string
  duration: string
  trackId: number
  albumId: number
}

const PlayListDialog = () => {
  const [visible, setVisible] = useState(false)
  const [data, setData] = useState<MediaItem[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [title, setTitle] = useState('播放列表')
  const [isReverse, setIsReverse] = useState(false)
  const [playMode, setPlayMode] = useState<'loop' | 'single' | 'random'>('loop')


  useEffect(() => {
    // 1. 先打印日志,确认useEffect是否执行
    console.log('play_list_dialog-useEffect')

    // 2. 定义回调函数
    const handleChange = ({ visible, data }: { visible: boolean; data: any }) => {
      console.log('play_list_dialog-handleChange', visible, data)
      setVisible(visible)
      if (data) {
        setData(data.data)
        setCurrentIndex(data.currentIndex)
        if (data.title) setTitle(data.title)
      }
    }

    // 3. 检查PlayListManager实例是否正确
    console.log('play_list_dialog-PlayListManager', PlayListManager)

    // 4. 订阅change事件
    PlayListManager.on('change', handleChange)

    // 5. 获取当前状态并同步
    const currentData = PlayListManager.getCurrentData()
    if (currentData) {
      handleChange({
        visible: PlayListManager.isVisible(),
        data: currentData
      })
    }
    return () => {
      PlayListManager.removeListener('change', handleChange)
    }
  }, [])

  // 处理音频项点击
  const handleItemPress = useCallback((item: MediaItem) => {
    // 调用原生播放器播放指定音频
    // NativeRNAudioPlayer.play(item.trackId)
    // 跳转到播放器页面
    // NativeModules.Page.start('tingcar://open?msg_type=player')
  }, [])

  // 切换播放模式
  const togglePlayMode = useCallback(() => {
    const modes: Array<'loop' | 'single' | 'random'> = ['loop', 'single', 'random']
    const currentIndex = modes.indexOf(playMode)
    const nextIndex = (currentIndex + 1) % modes.length
    const newMode = modes[nextIndex]
    setPlayMode(newMode)

    // 调用原生方法设置播放模式
    switch (newMode) {
      case 'single':
        NativeRNAudioPlayer.setPlayMode(1) // 单曲循环
        break
      case 'random':
        NativeRNAudioPlayer.setPlayMode(2) // 随机播放
        break
      default:
        NativeRNAudioPlayer.setPlayMode(0) // 列表循环
    }
  }, [playMode])

  // 切换列表顺序
  const toggleListOrder = useCallback(() => {
    const newOrder = !isReverse
    setIsReverse(newOrder)
    // 调用原生方法设置列表顺序
    NativeRNAudioPlayer.setPlayListOrder(newOrder ? 1 : 0)
  }, [isReverse])

  const handleClose = useCallback(() => {
    PlayListManager.hide()
  }, [])

  const renderItem = ({ item, index }: { item: MediaItem; index: number }) => {
    const isPlaying = index === currentIndex
    return (
      <Touch 
        style={[styles.itemContainer, isPlaying && styles.itemPlaying]}
        activeOpacity={0.8}
        onPress={() => handleItemPress(item)}
      >
        <View style={styles.itemLeft}>
          <Text style={[styles.itemIndex, isPlaying && styles.itemTextPlaying]}>
            {index + 1}
          </Text>
          <Text 
            style={[styles.itemTitle, isPlaying && styles.itemTextPlaying]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
        </View>
        <Text style={[styles.itemDuration, isPlaying && styles.itemTextPlaying]}>
          {item.duration}
        </Text>
      </Touch>
    )
  }

  const getPlayModeIcon = () => {
    if (playMode === 'random') {
      return IconMap.random_play;
    } else if (playMode === 'single') {
      return IconMap.single_play;
    }
    return IconMap.order_play;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
    >
      <Touch 
        style={styles.container}
        activeOpacity={1}
        onPress={handleClose}
      >
        <Touch 
          style={styles.content}
          activeOpacity={1}
          onPress={(e: any) => e.stopPropagation()}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Touch style={styles.closeButton} onPress={handleClose}>
              <IconFont iconName={IconMap.close} style={styles.closeIcon} />
            </Touch>
          </View>

          {/* List */}
          <FlatList
            data={isReverse ? [...data].reverse() : data}
            renderItem={renderItem}
            keyExtractor={item => item.id.toString()}
            style={styles.list}
          />

          {/* Footer */}
          <View style={styles.footer}>
            <Touch style={styles.footerButton} onPress={togglePlayMode}>
              <IconFont iconName={getPlayModeIcon()} style={styles.footerIcon} />
              <Text style={styles.footerIcon}>顺序播放</Text>
            </Touch>
            <Touch 
              style={styles.footerButton} 
              onPress={toggleListOrder}
            >
              <IconFont 
                iconName={isReverse ? IconMap.new_to_old : IconMap.old_to_new} 
                style={styles.footerIcon} 
              />
              <Text style={styles.footerIcon}>正序</Text>
            </Touch>
          </View>
        </Touch>
      </Touch>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
  },
  content: {
    backgroundColor: '#FFFFFF',
    borderRadius: xmCarUIEle(16),
    marginHorizontal: xmCarUIHSpace(52),
    maxHeight: '80%',
    width: '60%',
    height: '60%',
    alignSelf: 'center', // 水平居中
    position: 'absolute', // 使用绝对定位
    // left: '50%', // 水平居中
    // top: '50%', // 垂直居中 
    // transform: [{ // 使用transform修正位置
    //   translateX: '-50%',
    //   translateY: -50
    // }]
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: xmCarUIEle(20),
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  title: {
    fontSize: xmCarUIFont(28),
    fontWeight: '600',
    color: '#333333',
    textAlign: 'center',
    flex: 1, // 添加flex:1使其在父容器中居中
    alignSelf: 'center', // 在父容器中垂直居中
  },
  closeButton: {
    padding: xmCarUIEle(8),
  },
  closeIcon: {
    fontSize: xmCarUIFont(24),
    color: '#999999',
  },
  list: {
    flexGrow: 0,
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: xmCarUIEle(16),
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  itemPlaying: {
    backgroundColor: '#F5F5F5',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  itemIndex: {
    fontSize: xmCarUIFont(24),
    color: '#999999',
    width: xmCarUIEle(40),
  },
  itemTitle: {
    fontSize: xmCarUIFont(24),
    color: '#333333',
    flex: 1,
    marginRight: xmCarUIHSpace(16),
  },
  itemDuration: {
    fontSize: xmCarUIFont(24),
    color: '#999999',
  },
  itemTextPlaying: {
    color: '#FF5100',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: xmCarUIEle(20),
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  footerButton: {
    padding: xmCarUIEle(8),
  },
  footerIcon: {
    fontSize: xmCarUIFont(24),
    color: '#666666',
  },
})

export default memo(PlayListDialog)
