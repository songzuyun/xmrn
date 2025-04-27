// 基础的Payload接口
export interface Payload {

}

export interface EmptyPayload extends Payload {
}

// 基础的Event接口
export interface Event<T extends Payload> {
    dialogId: string;
    messageId: string;
    name: string;
    namespace: string;
    payload: T;
    timestamp: number;
}

// 语音识别payload
export interface SpeechRecognizePayload extends Payload {
    oneShot: boolean;
    askFree: boolean;
    format?: string;
    vad?: string;
    silenceMode?: string;
    progressiveMode: boolean;
    callMode: boolean;
    fullCallMode: boolean;
    phase?: string;
}

// 语音识别Event
export interface SpeechRecognizeEvent extends Event<SpeechRecognizePayload> {
    namespace: 'Speech';
    name: 'Recognize';
}

// 语音上传结束事件
export interface SpeechRecognizeEndedEvent extends Event<EmptyPayload> {
    namespace: 'Speech';
    name: 'RecognizeEnded';
}
// 文本查询payload
export interface SpeechTextQueryPayload extends Payload {
    content: string;
}
// 文本查询事件
export interface SpeechTextQueryEvent extends Event<SpeechTextQueryPayload> {
    namespace: 'Speech';
    name: 'TextQuery';
}

// 语音上传中断事件
export interface RecognizeInterruptedEvent extends Event<EmptyPayload> {
    namespace: 'Speech';
    name: 'RecognizeInterrupted';
}

// 场景payload
export interface ScenePayload extends Payload {
    agent?: string;      // 固定bobo
    scene?: string;      // 场景：搜索（Search）、播放页（Play）、波波常驻（BoBo）、功能按钮
    dialogId?: string;   // 对话ID，唯一标识一次对话
    functionAgentId?: number;  // 功能模块AgentId，scene=FunctionButton时必传
    trackId?: number;    // 内容引导的声音ID，没有就不填
    callMode?: boolean;  // 是否是实时语音交互模式
    voiceProcessingEnabled?: boolean; // 是否开启回音消除
    fullCallMode?: boolean; // 是否是全双工
}

// 场景上传事件
export interface AgentSceneEvent extends Event<ScenePayload> {
    namespace: 'ChatXmly';
    name: 'AgentScene';
}

// 创建场景事件的工具函数
// export function createSceneEvent(
//     dialogId: string,
//     messageId: string,
//     options: Partial<ScenePayload> = {}
// ): AgentSceneEvent {
//     return {
//         namespace: 'ChatXmly',
//         name: 'AgentScene',
//         dialogId,
//         messageId,
//         timestamp: Date.now(),
//         payload: {
//             agent: 'bobo',
//             callMode: false,
//             voiceProcessingEnabled: false,
//             fullCallMode: false
//         }
//     };
// }

// 使用示例：
/*
const sceneEvent = createSceneEvent('dialog_123', 'msg_456', {
    scene: 'Search',
    functionAgentId: 12345,
    trackId: 67890
});
*/

// 创建语音识别事件的工具函数
// export function createSpeechRecognizeEvent(
//     dialogId: string,
//     messageId: string,
//     options: Partial<SpeechRecognizePayload> = {}
// ): SpeechRecognizeEvent {
//     return {
//         namespace: 'Speech',
//         name: 'Recognize',
//         dialogId,
//         messageId,
//         timestamp: Date.now(),
//         payload: {
//             oneShot: false,
//             askFree: false,
//             progressiveMode: false,
//             callMode: false,
//             fullCallMode: false,
//         }
//     } as SpeechRecognizeEvent;
// }