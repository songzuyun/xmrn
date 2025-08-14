import { TurboModuleRegistry, NativeEventEmitter } from 'react-native';
import type { TurboModule } from 'react-native';
import { AccountGetUserInfoData } from '../types/accountGetUserInfoData';

export interface Spec extends TurboModule {
  // 用户信息
  getUserInfo(): Promise<AccountGetUserInfoData>;
  
  // 订阅相关
  subscribe(albumId: string): Promise<boolean>;
  unsubscribe(albumId: string): Promise<boolean>;

  // NativeModule 接口要求
  addListener(eventType: string): void;
  removeListeners(count: number): void;

  // 发送js端token给原生端，用于carsdk登录
  sendLoginInfoToNative(accessToken: string, refreshToken: string, uid: string): Promise<any>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('Account'); 