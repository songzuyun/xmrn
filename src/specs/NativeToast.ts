import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export interface Spec extends TurboModule {
  /**
   * 显示 Toast 提示
   * @param message 提示信息
   */
  showToast(message: string): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>(
  'NativeToast',
); 