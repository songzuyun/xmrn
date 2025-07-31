import { TurboModuleRegistry, NativeEventEmitter } from 'react-native';
import type { TurboModule } from 'react-native';

export enum PageType {
  PAGE_TYPE_HOME = 0,
  PAGE_TYPE_PLAYER = 1,
}

export interface Spec extends TurboModule {
  // 页面跳转
  start(url: string): Promise<boolean>;
  finish(code: number /* int */, data: string): void;

  // 页面类型
  setPageType(type: number): void;

  // NativeModule 接口要求
  addListener(eventType: string): void;
  removeListeners(count: number): void;

  // 跳转webview
  goWebView(url?: string, title?: string): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('Page'); 