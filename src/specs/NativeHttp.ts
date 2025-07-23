import { TurboModuleRegistry } from 'react-native';
import type { TurboModule } from 'react-native';

export interface Spec extends TurboModule {
  getRequest(params: {
    url: string;
    isPay?: boolean;
  }): Promise<string>;

  postRequest(params: {
    url: string;
    isPay?: boolean;
  }): Promise<string>;

  getRequestCommonParam(): Promise<any>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeHttp'); 