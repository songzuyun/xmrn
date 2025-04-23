import { EventEmitter } from 'events'

class SpeedManager extends EventEmitter {
  private static instance: SpeedManager
  private visible: boolean = false
  private currentSpeed: number = 1.0
  private applyToAlbum: boolean = false

  private constructor() {
    super()
  }

  public static getInstance(): SpeedManager {
    if (!SpeedManager.instance) {
      SpeedManager.instance = new SpeedManager()
    }
    return SpeedManager.instance
  }

  public static init(): void {
    SpeedManager.getInstance()
  }

  public show() {
    this.visible = true
    this.emit('change', { visible: true, speed: this.currentSpeed })
  }

  public hide() {
    this.visible = false
    this.emit('change', { visible: false, speed: this.currentSpeed })
  }

  public isVisible(): boolean {
    return this.visible
  }

  public getCurrentSpeed(): number {
    return this.currentSpeed
  }

  public setSpeed(speed: number) {
    this.currentSpeed = speed
    this.emit('change', { visible: this.visible, speed })
  }
}

export default SpeedManager.getInstance() 