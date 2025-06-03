import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export interface Spec extends TurboModule {
  getContainerWidth(): Promise<number>;
  getContainerHeight(): Promise<number>;
  getLayoutOrientation(): Promise<number>;
  getScreenType(): Promise<number>;
  isDarkMode(): Promise<boolean>;
  getSystemBarHeight(): Promise<{
    statusBarHeight: number;
    navigationBarHeight: number;
  }>;
}

export default TurboModuleRegistry.getEnforcing<Spec>(
  'NativeActivityConfig',
);