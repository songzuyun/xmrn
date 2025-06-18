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
  enqueueTextMessage(message: string): void;
  initConnectionSDK(): Promise<boolean>;
  showCreateAIChanelAgent(): void;
  setCurrentDialogID(dialogId: string): void;
  enqueuePlayAiRadio( radioId: string, episodeId: string): Promise<boolean>;
  enqueuePlayAiRadio2(radioId: string, episodeId: string, agent: string | null, title: string | null, sceneName: string | null): Promise<boolean>;
  enqueuePlayAgentInteraction(): Promise<boolean>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeAgent'); 