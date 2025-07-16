import { TurboModuleRegistry } from 'react-native';
import type { TurboModule } from 'react-native';
import { PlayStatusContextType } from '../context/playStatusContext';

export interface Spec extends TurboModule {
  // 播放控制
  play(): void;
  pause(): void;
  playPause(): void;
  playPre(): void;
  playNext(): void;
  playBack15(): void;
  playForward15(): void;
  seekTo(position: number): void;
  
  // 播放模式
  changePlayMode(): void;
  setPlayMode(mode: number): void; // 0: 列表循环, 1: 单曲循环, 2: 随机播放
  setPlayOrder(): void;
  setPlayListOrder(order: number): void; // 0: 正序, 1: 倒序
  
  // 播放内容
  playWithMediaId(mediaId: string): void;
  playWithTrack(trackId: string, albumId: string, playSource?: string | null): Promise<any>;
  playWithAlbum(albumId: string, playSource?: string | null): Promise<any>;
  playCard(cardId: string): Promise<any>;
  
  // 播放列表
  refreshList(isNext: boolean): Promise<any>;
  
  // 播放状态
  getPlayStatus(): Promise<PlayStatusContextType>;
  getCurrentAlbumCover(): Promise<any>;
  
  // 页面状态
  isEntryPlayer(isEntry: boolean): void;
  
  // 对话框
  showSoundEffectDialog(): void;
  showMediaListDialog(): void;
  
  // 订阅
  subscribe(): void;
  
  // AI 电台相关
  addAiRadioPart(radioId: string | null,
    episodeId: string | null,
    partId: string | null,
    title: string | null,
    ttsUrl?: string | null,
    ttsText?: string | null,
    trackId?: string | null): Promise<any>;
  playWithAiRadio(radioId: string | null, episodeId: string | null, partId: string | null): Promise<any>;
  playWidthTracks(trackId: string, albumId: string, trackIds: string, playSource?: string | null): Promise<any>;
  playWithAiRadio2(radioId: string | null, episodeId: string | null, partId: string | null, playSource?: string | null, title?: string | null, contentType?: string | null): Promise<any>;
  addAiRadioPart2(radioId: string | null, episodeId: string | null, partId: string | null, title: string | null, ttsUrl?: string | null, ttsText?: string | null, trackId?: string | null, messageId?: string | null, contentType?: string | null, aiTitle?: string | null): Promise<any>;
  playWithAlbum2(albumId: string, playSource?: string | null, isFromAssistant?: boolean): Promise<any>;
  playWithTrack2(trackId: string, albumId: string, playSource?: string | null,isFromAssistant?: boolean): Promise<any>;
  playWidthTracks2(trackId: string, albumId: string, trackIds: string, playSource?: string | null,isFromAssistant?: boolean): Promise<any>;
  // NativeModule 接口要求
  addListener(eventType: string): void;
  removeListeners(count: number): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NaitveRNAudioPlayer'); 