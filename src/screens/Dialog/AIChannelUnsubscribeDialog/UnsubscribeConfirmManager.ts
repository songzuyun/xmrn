import { EventEmitter } from 'events'
import { NativeModules } from 'react-native'

class UnsubscribeConfirmManager extends EventEmitter {
  private static instance: UnsubscribeConfirmManager
  private visible: boolean = false

  private constructor() {
    super()
  }

  public static getInstance(): UnsubscribeConfirmManager {
    if (!UnsubscribeConfirmManager.instance) {
      UnsubscribeConfirmManager.instance = new UnsubscribeConfirmManager()
    }
    return UnsubscribeConfirmManager.instance
  }

  public static init(): void {
    UnsubscribeConfirmManager.getInstance()
  }

  public show(radioId: string, creatorUid: string) {
    NativeModules.Log.d("airadio_dialog", `show radioId = ${radioId}`)
    this.visible = true
    this.emit('change', { visible: true, radioId, creatorUid })
  }

  public hide() {
    this.visible = false
    this.emit('change', { visible: false, radioId: '', creatorUid: '' })
  }

  public isVisible(): boolean {
    return this.visible
  }
}

export default UnsubscribeConfirmManager.getInstance() 