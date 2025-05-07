import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Platform,
  DeviceEventEmitter,
  TouchableWithoutFeedback,
  NativeModules
} from 'react-native';
import { useContainerSize } from '../../context/ContainerSizeContext';
import ai_icon from '../../appImages/ai_icon';
import ChatComponent from './components/ChatComponent';
import OneKeyListenComponent, { ItemActionButton } from './components/OneKeyListenCompont';
import SearchAlbumComponent, { ActionButton } from './components/SearchAlbumComponent';
import tracksData from '../../mocks/agent_search_tracks.json';
import albumsData from '../../mocks/agent_search_albums.json';
import AiSearchComponent from './components/AiSearchComponent';
import AgentDialogManager from './AgentDialogManager';
import { createSceneEvent } from '../../utils/AgentUtil';
import { createSpeechRecognizeEvent, createSpeechRecognizeEndedEvent } from '../../utils/AgentUtil';
import { createEventContext } from '../../utils/AgentUtil';


export interface Item {
  itemType: string;
  id: string;
  title: string;
  cover: string;
  albumId: string;
  albumTitle: string;
  trackId: string;
  trackTitle: string;
  duration: string;
  isVip: boolean;
}

export const AI_AGENT_EVENTS = {
  CONNECT_STATE: 'receiveConnectState',
  CONNECT_ERROR: 'receiveConnectError',
  TEXT_MESSAGE: 'receiveTextMessage',
  BINARY_MESSAGE: 'receiveBinaryMessage',
} as const;

// 弹窗参数接口定义
export interface DialogParams {
  scene?: string;          // 场景 1 = 创建AI电台, 2 = 主页搜索进入
}

// directive消息相关模型定义
interface DirectivePayload {
  contentId: string;
  final: boolean;
  text: string;
}

interface Directive {
  name: string;
  namespace: string;
  dialogId: string;
  messageId: string;
  payload: DirectivePayload;
}

const dialogId = Date.now().toString()

const Agent: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(true);
  const [state, setState] = useState<'thinking' | 'listening' | 'suggestion' | 'album' | 'track' | 'aiSearch'>('suggestion');
  const [message, setMessage] = useState<string>('理财如何入门');
  const [dialogParams, setDialogParams] = useState<DialogParams>({ scene: "2" });
  const { containerWidth } = useContainerSize();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // 使用src/mocks/agent_search_tracks.json 中的数据
  const mockItems: Item[] = tracksData.items.map((track: any) => ({
    ...track,
    id: String(track.id),
    cover: '',
    albumId: String(track.id),
    trackId: String(track.id),
    trackTitle: track.title,
    isVip: Boolean(track.isVip)
  }));

  const mockTrackActions: ItemActionButton[] = [
    { label: '简单快速进入1的推荐专辑', onPress: () => { } },
    { label: '股市投资相关的专辑', onPress: () => { } },
  ];

  // 使用 src/mocks/agent_search_albums.json 中的数据
  const mockAlbums: Item[] = albumsData.items.map((album: any) => ({
    ...album,
    id: String(album.id),
    cover: '',
    albumId: String(album.id),
    albumTitle: album.title,
    trackId: '',
    trackTitle: '',
    duration: '',
    isVip: Boolean(album.isVip)
  }));

  const mockAlbumActions: ActionButton[] = [
    { label: '简单快速进入1的推荐专辑', onPress: () => { } },
    { label: '股市投资相关的专辑', onPress: () => { } },
  ];

  // 初始化连接层SDK，监听连接状态
  useEffect(() => {
    const connectStateListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.CONNECT_STATE, (result: boolean) => {
      console.log('rn receive connect state', result);
      if (result) {
        sendSearchScentEvent();
        startRecord();
      }
    });
    const connectErrorListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.CONNECT_ERROR, (errCode: number) => {
      console.log('rn receive connect error', errCode);
    });

    NativeModules.Agent.initConnectionSDK().then((res: any) => {
      console.log('initConnectionSDK success', res);
      // 连接WebSocket
      if (NativeModules.Agent && typeof NativeModules.Agent.connect === 'function') {
        NativeModules.Agent.connect();
      } else {
        console.error('Agent native module is not available');
      }
    }).catch((err: any) => {
      console.log('initConnectionSDK error', err);
    });

    return () => {
      connectStateListener.remove();
      connectErrorListener.remove();
      setDialogParams({});
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // 监听文本消息
  useEffect(() => {
    const messageListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.TEXT_MESSAGE, (message: string) => {
      console.log('rn receive text message', message);
    });
    return () => {
      messageListener.remove();
    };
  }, []);

  // 上传搜索场景事件
  const sendSearchScentEvent = () => {
    let event = createSceneEvent(dialogId, Date.now().toString(), {
      agentId: "3",
      functionAgentId: "10011",
      scene: "IOVSearch"
    });
    let context = createEventContext();
    let searchSceneEvent = JSON.stringify({ event, context });
    console.log('sendAgentScentEvent', searchSceneEvent);
    NativeModules.Agent.sendTextMessage(searchSceneEvent)
  }

  // 上传创建电台场景事件
  const sendCreateRadioScentEvent = () => {
    let event = createSceneEvent(dialogId, Date.now().toString(), {
      agentId: "3",
      functionAgentId: "10010",
      scene: "IOVAIRadio"
    });
    let context = createEventContext();
    let createRadioSceneEvent = JSON.stringify({ event, context });
    console.log('sendCreateRadioScentEvent', createRadioSceneEvent);
    NativeModules.Agent.sendTextMessage(createRadioSceneEvent)
  }

  // 上传 SpeechRecognize Event
  const sendSpeechRecognizeEvent = () => {
    let event = createSpeechRecognizeEvent(dialogId, Date.now().toString());
    let context = createEventContext();
    let speechRecognizeEvent = JSON.stringify({ event, context });
    console.log('sendSpeechRecognizeEvent', speechRecognizeEvent);
    NativeModules.Agent.sendTextMessage(speechRecognizeEvent)
  }

  // 上传 SpeechRecognizeEnded Event
  const sendSpeechRecognizeEndedEvent = () => {
    let event = createSpeechRecognizeEndedEvent(dialogId, Date.now().toString());
    let context = createEventContext();
    let speechRecognizeEndedEvent = JSON.stringify({ event, context });
    console.log('sendSpeechRecognizeEndedEvent', speechRecognizeEndedEvent);
  }

  // 开始录音
  const startRecord = () => {
    console.log('开始录音');
    sendSpeechRecognizeEvent()
    NativeModules.Agent.startRecord();
    // 超时机制，10s后停止录音
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      stopRecord();
      setState('aiSearch');
    }, 10000);
  };

  // 结束录音
  const stopRecord = () => {
    console.log('结束录音');
    sendSpeechRecognizeEndedEvent()
    NativeModules.Agent.stopRecord();
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // 解析Directive消息
  const parseMessage = (message: string) => {
    try {
      const directive: Directive = JSON.parse(message);
      switch (directive.name) {
        case 'ttsStart':
          console.log('ttsStart')
          break
        case 'ttsEnd':
          console.log('ttsEnd')
          break
        case 'ttsFinish':
          console.log('ttsFinish')
          break
        case 'PlayList':
          console.log('PlayList')
          break
        case 'WrittenAnswer':
          console.log('WrittenAnswer')
          break
        case 'Suggestions':
          break
        case 'RecognizeResult':
          console.log('RecognizeResult');
          setMessage(prev => prev + directive.payload.text);
          break;
        case 'StartCapture':
          console.log('StartCapture')
          break
        case 'StopCapture':
          console.log('StopCapture')
          stopRecord()
          break
        case 'CollectInformation':
          console.log('CollectInformation')
          break
        case 'Error':
          console.log('Error')
          break
        case 'Noop':
          console.log('Noop')
          break
        default:
          console.warn(`unknown directive name: ${directive.name}`);
          break
      }
    } catch (error) {
      console.error('Failed to parse message:', error);
    }
  };

  // 渲染 UI
  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => AgentDialogManager.hide()}
    >
      <View style={styles.backdrop}>
        <TouchableWithoutFeedback onPress={() => AgentDialogManager.hide()}>
          <View style={styles.backdropTouchable}>
            {state === 'thinking' && (
              <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
                <ChatComponent icon={ai_icon} type="thinking" text={message} subtitle="思考中..." />
              </TouchableWithoutFeedback>
            )}
            {state === 'listening' && (
              <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
                <ChatComponent icon={ai_icon} type="listening" text="聆听中..." />
              </TouchableWithoutFeedback>
            )}
            {state === 'suggestion' && (
              <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
                <ChatComponent
                  icon={ai_icon}
                  type="suggestion"
                  subtitle="试着说"
                  titleList={[
                    '推荐一些悬疑小说',
                    '推荐一些科幻小说',
                    '推荐一些言情小说',
                  ]}
                />
              </TouchableWithoutFeedback>
            )}
            {state === 'album' && (
              <View onStartShouldSetResponder={() => true} onTouchEnd={e => e.stopPropagation()}>
                <SearchAlbumComponent
                  icon={ai_icon}
                  title="推荐一些悬疑小说"
                  items={mockAlbums}
                  actions={mockAlbumActions}
                />
              </View>
            )}
            {state === 'track' && (
              <View onStartShouldSetResponder={() => true} onTouchEnd={e => e.stopPropagation()}>
                <OneKeyListenComponent
                  icon={ai_icon}
                  title="推荐一些播客节目"
                  items={mockItems}
                  actions={mockTrackActions}
                />
              </View>
            )}
            {state === 'aiSearch' && (
              <View onStartShouldSetResponder={() => true} onTouchEnd={e => e.stopPropagation()}>
                <AiSearchComponent
                  icon={ai_icon}
                  title="理财如何入门"
                  info="理财入门需要​​系统学习+实践​​，从底层逻辑到具体操作逐步掌握。以下是一份适合新手的​​零基础理财入门指南​​，涵盖核心概念、步骤和避坑建议，帮你少走弯路！\n明确目标，建立正确的金钱观​​​​：\n 短期（1年内）：比如存够3-6个月应急金。\n 中期（3-5年）：买房首付、教育基金。\n 长期（10年以上）：养老、财富增值。"
                  items={mockAlbums}
                  actions={mockAlbumActions}
                />
              </View>
            )}
          </View>
        </TouchableWithoutFeedback>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdropTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  content: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  text: {
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
    marginTop: 8,
  },
  message: {
    fontSize: 20,
    color: '#333',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    fontSize: 30,
    color: '#333',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
});

export default Agent;