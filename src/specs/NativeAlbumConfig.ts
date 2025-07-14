import { TurboModuleRegistry } from 'react-native';
import type { TurboModule } from 'react-native';

export interface Spec extends TurboModule {
  getAlbumInfo(): Promise<any>;
  getAlbumInfo2(): Promise<any>;
  getAlbumPlaySpeedConfig(): Promise<any>;
  setAlbumPlaySpeedConfig(onlyForAlbum: boolean, prevSpeed: number, speed: number): void;
  getSkipConfig(): Promise<any>;
  setSkipConfig(forward: number, backward: number): Promise<void>;
  isSupportAISubtitle(): Promise<boolean>;
  getAISubtitleEnable(): Promise<boolean>;
  setAISubtitleEnable(enable: boolean): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeAlbumConfig'); 