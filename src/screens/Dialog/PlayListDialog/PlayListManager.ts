import { EventEmitter } from 'events'

interface PlayListItem {
  id: number
  title: string
  duration: string
  trackId: number
  albumId: number
}

interface ShowParams {
  title?: string
  data: PlayListItem[]
  currentIndex: number
}

class PlayListManager extends EventEmitter {
  private static instance: PlayListManager
  private visible: boolean = false
  private currentData: ShowParams | null = null

  private constructor() {
    super()
  }

  public static getInstance(): PlayListManager {
    if (!PlayListManager.instance) {
      PlayListManager.instance = new PlayListManager()
    }
    return PlayListManager.instance
  }

  public show(params: ShowParams) {
    // 1. 打印日志,记录传入的参数
    console.log('play_list_dialog-show', params)
    
    // 2. 保存当前数据到实例变量
    this.currentData = params
    
    // 3. 设置弹窗为可见状态 
    this.visible = true
    
    // 4. 触发change事件,通知订阅者(PlayListDialog组件)
    // - 在PlayListDialog组件中通过useEffect订阅了这个change事件
    // - 当触发change事件时,会执行handleChange回调
    // - handleChange会更新PlayListDialog的状态(visible/data等)
    // - 状态更新后会重新渲染PlayListDialog,展示播放列表弹窗
    this.emit('change', { visible: true, data: params })
  }

  public hide() {
    this.visible = false
    this.emit('change', { visible: false, data: null })
  }

  public isVisible(): boolean {
    return this.visible
  }

  public getCurrentData(): ShowParams | null {
    return this.currentData
  }
}

export default PlayListManager.getInstance() 