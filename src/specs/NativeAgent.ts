import { TurboModuleRegistry } from 'react-native';
import type { TurboModule } from 'react-native';

export interface Spec extends TurboModule {
  startInteractive(): void;
  stopInteractive(): void;
  startRecord(): void;
  stopRecord(): void;
  connect(): void;
  disconnect(): void;
  sendEvent(event: string): void;
  sendTextMessage(message: string): void;
  initConnectionSDK(): Promise<boolean>;
  showCreateAIChanelAgent(): void;
  setCurrentDialogID(dialogId: string): void;
  enqueuePlayAiRadio( radioId: string, episodeId: string): Promise<boolean>;
  enqueuePlayAgentInteraction(): Promise<boolean>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeAgent'); 