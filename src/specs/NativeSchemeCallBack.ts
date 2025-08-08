import { TurboModuleRegistry } from 'react-native';
import type { TurboModule } from 'react-native';

export interface Spec extends TurboModule {
    addListener(eventType: string): void;
    removeListeners(count: number): void;

    // 主动获取原生工厂当前Scheme参数
    getSchemeParams(): Promise<any>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('SchemeCallBack'); 