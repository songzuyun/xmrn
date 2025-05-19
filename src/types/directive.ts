// -------------------- Directive 消息相关模型定义

import { Item } from "../screens/Agent";

// 基础的Payload接口
export interface Payload {

}

export interface EmptyPayload extends Payload {
}

// 基础的Directive接口
export interface Directive<T extends Payload> {
    dialogId: string;
    messageId: string;
    name: string;
    namespace: string;
    payload: T;
    timestamp: number;
}

// 识别结果payload
export interface SpeechRecognizeResultPayload extends Payload {
    text: string;
    end_type: string
    end_flag: number
}

// 识别结果Directive
export interface SpeechRecognizeResultDirective extends Directive<SpeechRecognizeResultPayload> {
    namespace: 'Speech';
    name: 'RecognizeResult';
}

// TTS payload
export interface SpeechTtsPayload extends Payload {
    token: string
    text: string
    playSpeed: number
    contentType: string
    contentId: string
}
//  TTS开始Directive
export interface TTSStartDirective extends Directive<SpeechTtsPayload> {
    namespace: 'Speech';
    name: 'ttsStart';
}

//  TTS结束Directive
export interface SpeechTtsEndDirective extends Directive<SpeechTtsPayload> {
    namespace: 'Speech';
    name: 'ttsEnd';
}

// 语音开始录音Directive
export interface SpeechStartCaptureDirective extends Directive<EmptyPayload> {
    namespace: 'Speech';
    name: 'StartCapture';
}

// 语音结束录音Directive
export interface SpeechEndCaptureDirective extends Directive<EmptyPayload> {
    namespace: 'Speech';
    name: 'StopCapture';
}

// 语音播放url payload
export interface SpeechPlayUrlPayload extends Payload {
    token: string;
    url: string;
    text: string;
}

export interface WrittenAnswerPayload extends Payload {
    text: string;
    business: string;
    id: string;
    radioId: string;
    episodeId: string;
    partEnd: boolean;
    final: boolean;
}
export interface WrittenAnswerDirective extends Directive<WrittenAnswerPayload> {

}

export interface ImagePayload extends Payload {
    img: string;
    business: string;
}
export interface ImageDirective extends Directive<ImagePayload> {

}

export interface PlayUrlPayload extends Payload {
    title: string,
    url: string,
    action: string,
    id: String,
    track_id: number
}
export interface PlayUrlDirective extends Directive<PlayUrlPayload> {

}

export interface ErrorPayload extends Payload {
    message: string;
}
export interface ErrorDirective extends Directive<ErrorPayload> {
    conversationId: string;
}

export interface Noop extends Directive<{}> {}

// 语音播放url Directive
export interface SpeechPlayUrlDirective extends Directive<SpeechPlayUrlPayload> {
    namespace: 'Speech';
    name: 'PlayUrl';
}

// 播放列表 payload
export interface PlayListPayload extends Payload {
    items: Item[];
    contentType: string;
    command: string[];
}

// Select payload
export interface SelectPayload extends Payload {
    seq: number;
}








