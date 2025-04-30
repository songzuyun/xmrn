import { DeviceEventEmitter } from 'react-native';
import {DialogParams } from './index';

class AgentDialogManager {
  static show(params: DialogParams = {}) {
    DeviceEventEmitter.emit('showAgentDialog', params);
  }

  static hide() {
    DeviceEventEmitter.emit('hideAgentDialog');
  }
}

export default AgentDialogManager; 