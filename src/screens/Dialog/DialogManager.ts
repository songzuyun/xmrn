import { NativeEventEmitter, NativeModules } from 'react-native'
import PlayListManager from './PlayListDialog/PlayListManager'
import { GlobalEventEmitter } from '@xmly/rn-sdk'
import SpeedManager from './Speed/SpeedManager'
import MoreSettingsManager from './MoreSettings/MoreSettingsManager'
import SkipSettingsManager from './SkipSetting/SkipSettingsManager'

// 定义事件数据类型
interface PlayListEventData {
  title?: string
  list?: Array<{
    id: number
    title: string
    duration: string
    trackId: number
    albumId: number
  }>
  currentIndex?: number
  visible: boolean
}

interface PlayStatusEventData {
  currentIndex?: number
  isPlaying: boolean
  state: number
  mediaId: string
  mediaInfo: any
}

// 创建原生事件监听器
const AudioPlayerEventEmitter = new NativeEventEmitter(NativeModules.RNAudioPlayer)

class DialogManager {
  private static instance: DialogManager
  private initialized: boolean = false

  private constructor() {}

  public static getInstance(): DialogManager {
    if (!DialogManager.instance) {
      DialogManager.instance = new DialogManager()
    }
    return DialogManager.instance
  }

  public init() {
    console.log('play_list_dialog-init', this.initialized)
    if (this.initialized) {
      return
    }

    // 初始化时不应该直接显示弹窗
    // 先弹出来看样式，后续再改为用户交互触发
    // 这里只需要初始化 MoreSettingsManager
    GlobalEventEmitter.addListener('show_more_settings', () => {
      // 如果需要更新播放列表状态，可以在这里处理
      MoreSettingsManager.show()
    })


    // 监听播放列表弹窗事件
    AudioPlayerEventEmitter.addListener('play_list_dialog', (data: PlayListEventData) => {
        // GlobalEventEmitter.addListener('play_list_dialog', (data: PlayListEventData) => {
        console.log('play_list_dialog', data)
      if (data.visible) {
        PlayListManager.show({
          title: data.title || '播放列表',
          data: data.list || [],
          currentIndex: data.currentIndex || 0
        })
      } else {
        PlayListManager.hide()
      }
    })

    // 监听播放状态变化，可能需要更新播放列表
    GlobalEventEmitter.addListener('onPlayStatusChanged', (status: PlayStatusEventData) => {
      // 如果需要更新播放列表状态，可以在这里处理
      if (PlayListManager.isVisible()) {
        const currentData = PlayListManager.getCurrentData()
        if (currentData) {
          PlayListManager.show({
            ...currentData,
            currentIndex: status.currentIndex || currentData.currentIndex
          })
        }
      }
    })

    this.initialized = true
  }

  public destroy() {
    AudioPlayerEventEmitter.removeAllListeners('play_list_dialog')
    // GlobalEventEmitter.removeAllListeners('play_list_dialog')
    GlobalEventEmitter.removeAllListeners('onPlayStatusChanged')
    GlobalEventEmitter.removeAllListeners('show_more_settings')
    this.initialized = false
  }
}

export default DialogManager.getInstance() 