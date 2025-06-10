import { EventEmitter } from 'events';
import { NativeModules } from 'react-native';
import NativeLog from '../../../specs/NativeLog';

class ChannelListDialogManager extends EventEmitter {
  private static instance: ChannelListDialogManager;
  private visible: boolean = false;

  private constructor() {
    super();
  }

  public static getInstance(): ChannelListDialogManager {
    if (!ChannelListDialogManager.instance) {
      ChannelListDialogManager.instance = new ChannelListDialogManager();
    }
    return ChannelListDialogManager.instance;
  }

  public static init(): void {
    ChannelListDialogManager.getInstance();
  }

  public show() {
    NativeLog.d("aichannel_dialog", "show channel list dialog");
    this.visible = true;
    this.emit('change', { visible: true });
  }

  public hide() {
    this.visible = false;
    this.emit('change', { visible: false });
  }

  public isVisible(): boolean {
    return this.visible;
  }
}

export default ChannelListDialogManager.getInstance(); 
