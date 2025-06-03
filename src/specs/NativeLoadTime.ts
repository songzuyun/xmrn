import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export interface Spec extends TurboModule {
  /**
   * 记录加载时间点
   * @param tag 时间点标记
   */
  trace(tag: string): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>(
  'NativeLoadTime',
); 