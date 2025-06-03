import { TurboModuleRegistry } from 'react-native';
import type { TurboModule } from 'react-native';
import { Env } from '../types/common';

export interface Spec extends TurboModule {
  getEnv(): Promise<Env>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeEnv'); 