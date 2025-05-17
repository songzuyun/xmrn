import {
    AgentSceneEvent,
    ScenePayload,
    SpeechRecognizeEvent,
    SpeechRecognizePayload,
    SpeechRecognizeEndedEvent,
    PlayEvent,
    SpeechTextQueryEvent,
    SpeechTextQueryPayload
} from '../types/event';
import { Context, OutputMode, PlayCommandType } from '../types/context';
import { Item } from '../screens/Agent';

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
            scene: options.scene,
            radioId: options.radioId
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
            one_shot: false,
            ask_free: false,
            progressive_mode: true,
            call_mode: false,
            full_call_mode: false,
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

// 创建文本查询事件的工具函数
export function createSpeechTextQueryEvent(
    dialogId: string,
    messageId: string,
    content: string
): SpeechTextQueryEvent {
    return {
        namespace: 'Speech',
        name: 'TextQuery',
        dialogId: dialogId,
        messageId: messageId,
        timestamp: Date.now().toString(),
        payload: { content: content }
    }
}

export function createPlayEvent(
    dialogId: string,
    messageId: string,
    id: string,
    radioId: string,
    episodeId: string
): PlayEvent {
    return {
        namespace: 'ChatXmly',
        name: 'Play',
        dialogId: dialogId,
        messageId: messageId,
        timestamp: Date.now().toString(),
        payload: {
            itemType: "aiRadio",
            id: id,
            radioId: radioId,
            episodeId: episodeId
        }
    }
}



// 创建上下文
export function createEventContext(displayList?: Item[]): Context {
    return {
        app: {
            package: 'com.ximalaya.iox',
            page: '',
            params: {
                outputMode: OutputMode.Audio,
                displayList: displayList,
                player: {
                    playCommandType: PlayCommandType.Local
                }
            },
        },
    };
};

