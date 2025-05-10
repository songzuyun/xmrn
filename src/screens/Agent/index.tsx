import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
import AgentDialogManager from './AgentDialogManager';
import { createSceneEvent } from '../../utils/AgentUtil';
import { createSpeechRecognizeEvent, createSpeechRecognizeEndedEvent } from '../../utils/AgentUtil';
import { createEventContext } from '../../utils/AgentUtil';
import { requestAgentSug } from '../../services/requestAgentSug';
import ContentComponent from './components/ContentComponent';
import { ActionButton } from './components/SearchAlbumComponent';
import { ItemActionButton } from './components/OneKeyListenCompont';
import CreateRadioComponent from './components/CreateRadioComponent';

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

interface AgentSug {
  aiRadioList: any;
  orgSug: string;
  sug: string;
  trackId: number;
  type: string;
}

export const AI_AGENT_EVENTS = {
  CONNECT_STATE: 'receiveConnectState',
  CONNECT_ERROR: 'receiveConnectError',
  TEXT_MESSAGE: 'receiveTextMessage',
  BINARY_MESSAGE: 'receiveBinaryMessage',
} as const;

// 参数接口定义
export interface AgentParams {
  scene?: string;          // 场景 1 = 创建AI电台, 2 = 主页搜索进入
}

const dialogId = Date.now().toString()

const Agent: React.FC<{ params?: AgentParams }> = ({ params }) => {
  const [visible, setVisible] = useState<boolean>(true);
  const [state, setState] = useState<'thinking' | 'listening' | 'suggestion' | 'replying' | 'album' | 'track' | 'aiSearch'>('suggestion');
  const [recognizeResult, setRecognizeResult] = useState<string>('');
  const [reply, setReply] = useState<string>('');
  const [items, setItems] = useState<Item[]>([]);
  const [albumSuggestions, setAlbumSuggestions] = useState<string[]>([]);
  const [trackSuggestions, setTrackSuggestions] = useState<string[]>([]);
  const [aiSearchSuggestions, setAiSearchSuggestions] = useState<string[]>([]);
  const [suggestionTitles, setSuggestionTitles] = useState<string[]>([]);
  const [contentType, setContentType] = useState<string>('album');

  const { containerWidth } = useContainerSize();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const stateRef = useRef(state);
  const [isSuggestionsFetched, setIsSuggestionsFetched] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [showChatComponent, setShowChatComponent] = useState<boolean>(true);
  const [showContentComponent, setShowContentComponent] = useState<boolean>(false);
  const [showCreateRadioComponent, setShowCreateRadioComponent] = useState<boolean>(false);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // track
  const handleTrackActionPress = useCallback((label: string) => {
    // 处理点击逻辑
    console.log(`点击了: ${label}`);
  }, []);

  const trackActions: ItemActionButton[] = useMemo(
    () =>
      trackSuggestions.map(label => ({
        label,
        onPress: () => handleTrackActionPress(label),
      })),
    [trackSuggestions, handleTrackActionPress]
  );

  // album
  const handleAlbumActionPress = useCallback((label: string) => {
    // 处理点击逻辑
    console.log(`点击了: ${label}`);
  }, []);

  const albumActions: ActionButton[] = useMemo(
    () =>
      albumSuggestions.map(label => ({
        label,
        onPress: () => handleAlbumActionPress(label),
      })),
    [albumSuggestions, handleAlbumActionPress]
  );

  // aiSearch
  const handleAiSearchActionPress = useCallback((label: string) => {
    // 处理点击逻辑
    console.log(`点击了: ${label}`);
  }, []);

  const aiSearchActions: ItemActionButton[] = useMemo(
    () =>
      aiSearchSuggestions.map(label => ({
        label,
        onPress: () => handleAiSearchActionPress(label),
      })),
    [aiSearchSuggestions, handleAiSearchActionPress]
  );

  // 获取s列表
  useEffect(() => {
    let isMounted = true;
    const fetchSuggestions = async () => {
      try {
        const res = await requestAgentSug();
        const sugs: AgentSug[] = JSON.parse(res);
        const sugList = sugs.map(item => item.sug);
        console.log('sugList', sugList);
        if (isMounted) setSuggestionTitles(sugList);
      } catch (error) {
        console.error('Failed to fetch sug:', error);
      } finally {
        if (isMounted) setIsSuggestionsFetched(true);
      }
    };
    fetchSuggestions();
    return () => { isMounted = false; };
  }, []);

  // 初始化连接层SDK，监听连接状态
  useEffect(() => {
    const connectStateListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.CONNECT_STATE, (result: boolean) => {
      if (result) {
        console.log('dialogParams.scene ==>', params?.scene)
        if (params?.scene === '1') {
          sendCreateRadioScentEvent();
        } else if (params?.scene === '2') {
          sendSearchScentEvent();
        }
        setIsConnected(true);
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
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // 只有两者都完成时才开始录音
  useEffect(() => {
    if (isSuggestionsFetched && isConnected) {
      startRecord([]);
    }
  }, [isSuggestionsFetched, isConnected]);

  // 监听文本消息
  useEffect(() => {
    const messageListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.TEXT_MESSAGE, (message: string) => {
      console.log('rn receive text message', message);
      parseMessage(message)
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
    let context = createEventContext(items);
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
  const sendSpeechRecognizeEvent = (items: Item[]) => {
    let event = createSpeechRecognizeEvent(dialogId, Date.now().toString());
    let context = createEventContext(items);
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
  const startRecord = (items: Item[]) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    // 先设定5s之后开始进入录音
    timerRef.current = setTimeout(() => {
      console.log('开始录音');
      sendSpeechRecognizeEvent(items)
      NativeModules.Agent.startRecord();
      setRecognizeResult('')
      setState('listening')
    }, 5000);
  };

  const handleCloseDialog = () => {
    stopRecord()
    AgentDialogManager.hide()
  }

  // 结束录音
  const stopRecord = () => {
    console.log('结束录音');
    sendSpeechRecognizeEndedEvent()
    NativeModules.Agent.stopRecord();
  };

  // 解析Directive消息
  const parseMessage = (message: string) => {
    try {
      const { directive } = JSON.parse(message);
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
          setState('replying')
          setShowContentComponent(true)
          let contentType = directive.payload.contentType
          if (contentType === 'searchAlbum') {
            setContentType('album')
            setItems(directive.payload.items)
          } else if (contentType === 'oneKeyListen') {
            setContentType('track')
            setItems(directive.payload.items)
          } else if (contentType === 'aiSearch') {
            setContentType('aiSearch')
            setItems(directive.payload.items)
          }

          if (timerRef.current) {
            clearTimeout(timerRef.current);
          }
          timerRef.current = setTimeout(() => {
            setSuggestionTitles(['播放第1个', '播放第2个'])
            setState('suggestion');
            startRecord(directive.payload.items);
          }, 3000);
          break
        case 'WrittenAnswer':
          console.log('WrittenAnswer')
          if (params?.scene === '2' && stateRef.current === 'aiSearch') {
            // AI搜索场景
            setReply(directive.payload.text)
          } else if (params?.scene === '1') {
            // 创建电台场景
            setShowChatComponent(false)
            setShowContentComponent(false)
            setShowCreateRadioComponent(true)
          }
          break
        case 'Suggestions':
          console.log('state ==>', state)
          if (stateRef.current === 'album') {
            setAlbumSuggestions(directive.payload.suggestions)
          } else if (stateRef.current === 'track') {
            setTrackSuggestions(directive.payload.suggestions)
          } else if (stateRef.current === 'aiSearch') {
            setAiSearchSuggestions(directive.payload.suggestions)
          }
          break
        case 'RecognizeResult':
          setRecognizeResult(directive.payload.text);
          break;
        case 'StartCapture':
          console.log('StartCapture')
          break
        case 'StopCapture':
          console.log('StopCapture')
          stopRecord()
          setState('thinking')
          break
        case 'Select':
          console.log('Select')
          let seq = directive.payload.seq
          console.log('seq ==>', seq)
          let item = items[seq]
          if (item.itemType === 'album') {
            NativeModules.RNAudioPlayer.playWithAlbum(item.id).then((res: any) => {
              console.log('playWithAlbum success', res)
            }).catch((err: any) => {
              console.log('playWithAlbum error', err)
            })
          } else if (item.itemType === 'track') {
            NativeModules.RNAudioPlayer.playWithTrack(item.id, item.albumId).then((res: any) => {
              console.log('playWithTrack success', res)
            }).catch((err: any) => {
              console.log('playWithTrack error', err)
            })
          } else if (item.itemType === 'aiSearch') {
            //
          }
          console.log('item ==>', item)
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
      onRequestClose={() => handleCloseDialog()}
    >
      <View style={styles.backdrop}>
        {/* 遮罩层，点击关闭 */}
        <TouchableWithoutFeedback onPress={() => handleCloseDialog()}>
          <View style={styles.overlay} />
        </TouchableWithoutFeedback>
        {/* 弹窗内容，不响应关闭事件 */}
        <View style={styles.cardContainer}>
          {/* 上半部分：聊天组件 */}

          {showChatComponent && (<View style={styles.chatSection}>
            <ChatComponent
              icon={ai_icon}
              type={
                state === 'thinking' || state === 'listening' || state === 'suggestion' || state === 'replying'
                  ? state
                  : 'suggestion'
              }
              text={
                state === 'thinking' || state === 'replying'
                  ? recognizeResult
                  : state === 'listening'
                    ? (recognizeResult || '聆听中...')
                    : ''
              }
              subtitle={
                state === 'thinking'
                  ? '思考中...'
                  : state === 'suggestion'
                    ? '试着说'
                    : ''
              }
              titleList={state === 'suggestion' ? suggestionTitles : []}
            />
          </View>)}

          {/* 分割线 */}
          <View style={styles.divider} />
          {/* 下半部分：内容反馈组件，根据state动态切换 */}
          {showContentComponent && (<View style={styles.contentSection}>
            <ContentComponent
              contentType={contentType}
              icon={ai_icon}
              title={recognizeResult}
              reply={reply}
              albumItems={items}
              trackItems={items}
              aiSearchItems={items}
              albumActions={albumActions}
              trackActions={trackActions}
              aiSearchActions={aiSearchActions}
            />
          </View>)}
          {/* 创建电台组件 */}
          {showCreateRadioComponent && (<View style={styles.createRadioSection}>
            <CreateRadioComponent
              onCancel={handleCloseDialog} />
          </View>)}

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: 1,
  },
  cardContainer: {
    width: '90%',
    maxWidth: 900,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    alignSelf: 'center',
    zIndex: 2,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  chatSection: {
    width: '100%',
    padding: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  contentSection: {
    width: '100%',
    padding: 16,
    height: 500,
  },
  createRadioSection: {
    width: '100%',
    padding: 16,
    height: 300,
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
  flexContainer: {
    flex: 1,
    width: '100%',
    flexDirection: 'column',
  },
  chatContainer: {
    height: '40%', // 固定上半部分高度
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 16,
  },
  contentContainer: {
    flex: 1, // 占剩余空间
    width: '100%',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
});

export default Agent;