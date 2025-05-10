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
    timestamp: string;
}

// 语音识别payload
export interface SpeechRecognizePayload extends Payload {
    one_shot: boolean;
    ask_free: boolean;
    format?: string;
    vad?: string;
    silence_mode?: string;
    progressive_mode: boolean;
    call_mode: boolean;
    full_call_mode: boolean;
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

export interface NoopEvent extends Event<{}> {
    namespace: 'Speech';
    name: 'Noop';
}

export interface PlayLoad extends Payload {
    itemType: "aiRadio";
    id: string;
    radioId: string;
    episodeId: string;
}

export interface PlayEvent extends Event<PlayLoad> {
    namespace: 'ChatXmly';
    name: 'Play';
}

// 场景payload
export interface ScenePayload extends Payload {
    agentId?: string;
    functionAgentId?: string;
    scene?: string;
    radioId?: string;
}

// 场景上传事件
export interface AgentSceneEvent extends Event<ScenePayload> {
    namespace: 'ChatXmly';
    name: 'AgentScene';
}