import { DeviceEventEmitter } from 'react-native';
import { AI_AGENT_EVENTS, DialogParams } from './index';

class AiAgentManager {
  static show(params: DialogParams = {}) {
    DeviceEventEmitter.emit(AI_AGENT_EVENTS.SHOW, params);
  }

  static hide() {
    DeviceEventEmitter.emit(AI_AGENT_EVENTS.HIDE);
  }
}

export default AiAgentManager; 