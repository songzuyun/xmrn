import { TurboModuleRegistry } from 'react-native';
import type { TurboModule } from 'react-native';

export interface Spec extends TurboModule {
  init(albumId: string, isAutoPlay: boolean): Promise<boolean>;
  release(): void;
  loadList(): void;
  refreshList(isForce: boolean): void;
  loadPage(): void;
  togglePlayOrder(): void;
  loadMore(): Promise<boolean>;
  loadPrevious(): Promise<boolean>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeAlbumDetail'); 