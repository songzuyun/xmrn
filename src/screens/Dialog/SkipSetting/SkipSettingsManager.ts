import { DeviceEventEmitter } from 'react-native'
import { SkipSettings } from './types'

// 事件类型常量
export const SHOW_SKIP_SETTINGS = 'SHOW_SKIP_SETTINGS'
export const HIDE_SKIP_SETTINGS = 'HIDE_SKIP_SETTINGS'
export const SKIP_SETTINGS_CHANGED = 'SKIP_SETTINGS_CHANGED'

export class SkipSettingsManager {
  private static instance: SkipSettingsManager
  private settings: SkipSettings = {
    initIntro: 0,
    initOutro: 0,
    recommendIntro: 0,
    recommendOutro: 0
  }

  private constructor() { }

  public static getInstance(): SkipSettingsManager {
    if (!SkipSettingsManager.instance) {
      SkipSettingsManager.instance = new SkipSettingsManager()
    }
    return SkipSettingsManager.instance
  }

  public static init() {
    SkipSettingsManager.getInstance()
  }

  // 显示跳过设置弹窗
  public show(settings: SkipSettings) {
    console.log('SkipSettingsManager', settings)
    this.settings = settings
    DeviceEventEmitter.emit(SHOW_SKIP_SETTINGS, settings)
  }

  // 隐藏跳过设置弹窗
  public hide() {
    DeviceEventEmitter.emit(HIDE_SKIP_SETTINGS)
  }

  // 更新跳过设置
  public updateSettings(settings: SkipSettings) {
    this.settings = settings
    DeviceEventEmitter.emit(SKIP_SETTINGS_CHANGED, settings)
  }

  // 获取当前设置
  public getSettings(): SkipSettings {
    return this.settings
  }

  // 添加显示事件监听器
  public addShowListener(listener: (settings: SkipSettings) => void) {
    DeviceEventEmitter.addListener(SHOW_SKIP_SETTINGS, listener)
  }

  // 添加隐藏事件监听器
  public addHideListener(listener: () => void) {
    DeviceEventEmitter.addListener(HIDE_SKIP_SETTINGS, listener)
  }

  // 添加设置变更事件监听器
  public addSettingsChangedListener(listener: (settings: SkipSettings) => void) {
    DeviceEventEmitter.addListener(SKIP_SETTINGS_CHANGED, listener)
  }


  // 移除事件监听器
  // public removeListeners() {
  //   //暂时用不到，要分开remove
  // }
  // 移除事件监听器
  public removeVisibleListeners() {
    DeviceEventEmitter.removeAllListeners(SHOW_SKIP_SETTINGS)
    DeviceEventEmitter.removeAllListeners(HIDE_SKIP_SETTINGS)
  }

  // 移除事件监听器
  public removeChangedListener() {
    DeviceEventEmitter.removeAllListeners(SKIP_SETTINGS_CHANGED)
  }
}

export default SkipSettingsManager.getInstance() 