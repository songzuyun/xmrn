import { TurboModuleRegistry, NativeEventEmitter } from 'react-native';
import type { TurboModule } from 'react-native';

export interface Spec extends TurboModule {
  checkTransferComponentVisibility(): Promise<{ isVisible: boolean; displayMessage: string; isTransferring: boolean }>;
  showTransferDialog(): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('AudioTransfer'); 