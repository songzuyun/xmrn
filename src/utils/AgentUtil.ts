import {
    AgentSceneEvent,
    ScenePayload,
    SpeechRecognizeEvent,
    SpeechRecognizePayload,
    SpeechRecognizeEndedEvent
} from '../types/event';
import { Context, OutputMode } from '../types/context';

// 创建场景事件的工具函数
export function createSceneEvent(
    dialogId: string,
    messageId: string,
    options: Partial<ScenePayload> = {}
): AgentSceneEvent {
    return {
        namespace: 'ChatXmly',
        name: 'AgentScene',
        dialogId: dialogId,
        messageId: messageId,
        timestamp: Date.now().toString(),
        payload: {
            agentId: options.agentId,
            functionAgentId: options.functionAgentId,
            scene: options.scene
        }
    };
}

// 创建语音识别事件的工具函数
export function createSpeechRecognizeEvent(
    dialogId: string,
    messageId: string,
    options: Partial<SpeechRecognizePayload> = {}
): SpeechRecognizeEvent {
    return {
        namespace: 'Speech',
        name: 'Recognize',
        dialogId: dialogId,
        messageId: messageId,
        timestamp: Date.now().toString(),
        payload: {
            oneShot: false,
            askFree: false,
            progressiveMode: false,
            callMode: false,
            fullCallMode: false,
            phase: 'all',
            vad: 'cloud'
        }
    };
}

// 创建语音结束事件的工具函数
export function createSpeechRecognizeEndedEvent(
    dialogId: string,
    messageId: string
): SpeechRecognizeEndedEvent {
    return {
        namespace: 'Speech',
        name: 'RecognizeEnded',
        dialogId: dialogId,
        messageId: messageId,
        timestamp: Date.now().toString(),
        payload: {}
    };
}


// 创建上下文
export function createContext(): Context {
    return {
        app: {
            package: 'com.ximalaya.iox',
            page: '',
            params: {
                outputMode: OutputMode.Audio
            },
        },
    };
};

