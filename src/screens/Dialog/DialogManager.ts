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
    console.log('dialog-init', this.initialized)
    if (this.initialized) {
      return
    }
   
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