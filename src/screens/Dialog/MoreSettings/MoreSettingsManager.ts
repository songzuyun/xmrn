import { EventEmitter } from 'events'

class MoreSettingsManager extends EventEmitter {
  private static instance: MoreSettingsManager
  private visible: boolean = false

  private constructor() {
    super()
  }

  public static getInstance(): MoreSettingsManager {
    if (!MoreSettingsManager.instance) {
      MoreSettingsManager.instance = new MoreSettingsManager()
    }
    return MoreSettingsManager.instance
  }

  public static init(): void {
    MoreSettingsManager.getInstance()
  }

  public show() {
    console.log('MoreSettingsManager show')
    console.log('MoreSettingsManager visible before:', this.visible)
    this.visible = true
    console.log('MoreSettingsManager visible after:', this.visible)
    this.emit('change', { visible: true })
    console.log('MoreSettingsManager emitted change event')
  }

  public hide() {
    this.visible = false
    this.emit('change', { visible: false })
  }

  public isVisible(): boolean {
    return this.visible
  }
}

export default MoreSettingsManager.getInstance() 