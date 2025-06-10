import { DeviceEventEmitter } from 'react-native';
import {AgentParams } from './index';

class AgentDialogManager {
  static show(params: AgentParams = {}) {
    DeviceEventEmitter.emit('showAgentDialog', params);
  }

  static hide() {
    DeviceEventEmitter.emit('hideAgentDialog');
  }
}

export default AgentDialogManager; 