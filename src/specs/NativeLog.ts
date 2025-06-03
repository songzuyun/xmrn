import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export interface Spec extends TurboModule {
  d(tag:string,message:string): void;
  e(tag:string,message:string): void;
  i(tag:string,message:string): void;
  w(tag:string,message:string): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>(
  'NativeLog',
);