import { TurboModuleRegistry } from 'react-native';
import type { TurboModule } from 'react-native';

export interface Spec extends TurboModule {
  getMainColor(imageUrl: string): Promise<{
    r: string;
    g: string;
    b: string;
    a: string;
  }>;
  getMainColorHSLWithUrl(imageUrl: string): Promise<{
    h: number;
    s: number;
    l: number;
  }>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeImage'); 