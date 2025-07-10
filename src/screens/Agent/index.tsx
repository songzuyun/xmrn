import React, { useState, useEffect, useRef, useCallback, useMemo, useContext } from 'react';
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
import { createSceneEvent, createSpeechTextQueryEvent } from '../../utils/AgentUtil';
import { createSpeechRecognizeEvent, createSpeechRecognizeEndedEvent } from '../../utils/AgentUtil';
import { createEventContext } from '../../utils/AgentUtil';
import { requestAgentSug } from '../../services/requestAgentSug';
import ContentComponent from './components/ContentComponent';
import { ActionButton } from './components/SearchAlbumComponent';
import { ItemActionButton } from './components/OneKeyListenCompont';
import { xmCarUIFix, xmCarUIFont, xmCarUIHSpace, xmCarUIShortFont, xmCarUIVSpace } from '../../utils/bigScreen';
import { ThemeContext } from '../../context/themeContext';
import CreateRadioComponent from './components/CreateRadioComponent';
import { RootNavigationProps } from '../../routes/type';
import { AI_CHANNEL_STATUS, FRAMEWORK_STATUS, useWebSocket, useCreateRadioID, useAiChannelInfoStatus, useIsConnected } from '../../context/webSocketService';
import { navigationRef } from '../../utils/navigationService';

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
} as const;

// 参数接口定义
export interface AgentParams {
  scene?: string;          // 场景 1 = 创建AI电台, 2 = 主页搜索进入
  navigation?: RootNavigationProps; // 支持通过 params 传递 navigation
}

const Agent: React.FC<{ params?: AgentParams }> = ({ params }) => {
  const theme = useContext(ThemeContext);
  
  // 将dialogId移到组件内部，确保每次组件挂载时都重新生成
  const dialogId = useMemo(() => Date.now().toString(), []);
  
  const [isShow, setIsShow] = useState(false);
  const [visible, setVisible] = useState<boolean>(true);
  const [state, setState] = useState<'thinking' | 'listening' | 'suggestion' | 'replying'>('suggestion');
  const [recognizeResult, setRecognizeResult] = useState<string>('');
  const [reply, setReply] = useState<string>('');
  const [items, setItems] = useState<Item[]>([]);
  const itemsRef = useRef<Item[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [sugTitles, setSugTitles] = useState<string[]>([]);
  const [contentType, setContentType] = useState<string>('');
  const contentTypeRef = useRef<string>('');

  const { containerWidth } = useContainerSize();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const stateRef = useRef(state);
  const trackIds = useRef<string>("");
  const [isSuggestionsFetched, setIsSuggestionsFetched] = useState(false);
  const [showChatComponent, setShowChatComponent] = useState<boolean>(true);
  const [showContentComponent, setShowContentComponent] = useState<boolean>(false);
  const [showCreateRadioComponent, setShowCreateRadioComponent] = useState<boolean>(false);
  const { createAiChannel, connect, updateAIChannelStatus } = useWebSocket()
  const createRadioID = useCreateRadioID();
  const aiChannelInfoStatus = useAiChannelInfoStatus();
  const isConnected = useIsConnected();
  const messageTypeMap = useRef<Map<string, string>>(new Map());
  const writeMessageMap = useRef<Map<string, string>>(new Map());
  const replayMessageId = useRef<string>('');
  const isRecording = useRef<boolean>(false);
  const recordTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isRecorded = useRef<boolean>(false);
  const playListRecordMessageId = useRef("");

  useEffect(() => {
    stateRef.current = state;

    NativeModules.Log.d('airadio_create', "Agent component state changed:" + state);

  }, [state]);

  // Add logging for createRadioID changes
  useEffect(() => {
    console.log('airadio_create', "Agent component createRadioID changed:", createRadioID);
  }, [createRadioID]);

  // Add logging for aiChannelInfoStatus changes
  useEffect(() => {
    console.log('airadio_create', "Agent component aiChannelInfoStatus changed:", aiChannelInfoStatus);
  }, [aiChannelInfoStatus]);

  const currentLabelRef = useRef<string | null>(null);

  const handleActionPress = useCallback((label: string) => {
    // 处理点击逻辑
    console.log(`点击了: ${label}`);
    NativeModules.Agent.startInteractive();
    currentLabelRef.current = label;
    sendSpeechTextQueryEvent(label)
    setRecognizeResult(label)
    setState('thinking')
  }, []);


  const actionButtons: ActionButton[] = useMemo(
    () =>
      suggestions.map(label => ({
        label,
        onPress: () => handleActionPress(label),
      })),
    [suggestions, handleActionPress]
  );

  // 获取sug列表
  useEffect(() => {
    let isMounted = true;
    const fetchSuggestions = async () => {
      try {
        const res = await requestAgentSug();
        const sugs: AgentSug[] = JSON.parse(res);
        const sugList = sugs.map(item => item.sug);
        console.log('sugList', sugList);
        if (isMounted) setSugTitles(sugList);
      } catch (error) {
        console.error('Failed to fetch sug:', error);
      } finally {
        if (isMounted) setIsSuggestionsFetched(true);
      }
    };
    fetchSuggestions();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {

    if (aiChannelInfoStatus === AI_CHANNEL_STATUS.ERROR) {
      console.log('airadio_create', "AI频道状态为错误，关闭创建电台弹窗。。。")
      AgentDialogManager.hide()
      return
    }

    if (aiChannelInfoStatus === AI_CHANNEL_STATUS.LOADED && visible) {
      console.log('airadio_create', "关闭创建电台弹窗。。。")
      console.log('airadio_create', "createRadioID value:", createRadioID)
      console.log('airadio_create', "aiChannelInfoStatus:", aiChannelInfoStatus)
      console.log('airadio_create', "visible:", visible)
      AgentDialogManager.hide()
      NativeModules.Log.d("airadio_create", "Agent弹窗关闭，跳转播放页 createRadioID: " + createRadioID)
      if (createRadioID) {
        navigationRef.current?.navigate('AIChannelPlayerPage', { "source": "create_radio", "sourceRadioId": createRadioID, "radioType": "subscribe" });
      } else {
        console.log('airadio_create', "Warning: createRadioID is empty when trying to navigate");
      }
    }
  }, [aiChannelInfoStatus, createRadioID, visible])

  useEffect(() => {
    const lostAudioFocusListener = DeviceEventEmitter.addListener('audioFocusLost', () => {
        NativeModules.Log.d('airadio_create', "RN 失去焦点，关闭 agent 对话框");
        handleCloseDialog();
    })
    return () => {
      lostAudioFocusListener.remove();
    }
  }, [])

  // 初始化连接层SDK，监听连接状态
  useEffect(() => {
    if (params?.scene === '1') {
      updateAIChannelStatus(AI_CHANNEL_STATUS.LOADING)
      console.log('airadio_create', "进入创建电台。。。。。, 调用 startInteractive")
      NativeModules.Agent.startInteractive();
      createAiChannel();
    } else if (params?.scene === '2') {
      connect();
    }

    const connectStateListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.CONNECT_STATE, (result: boolean) => {
      if (result) {
        console.log('dialogParams.scene ==>', params?.scene)
        // if (params?.scene === '1') {
        //   createAiChannel();
        // } else 
        if (params?.scene === '2') {
          sendSearchScentEvent();
          NativeModules.Agent.startInteractive();
        }
        // setIsConnected(true);
        // NativeModules.Agent.startInteractive();
      }
    });

    const connectErrorListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.CONNECT_ERROR, (errCode: number) => {
      console.log('rn receive connect error', errCode);
    });

    return () => {
      connectErrorListener.remove();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      if (recordTimeoutRef.current) {
        clearTimeout(recordTimeoutRef.current);
      }
    };
  }, []);


  useEffect(() => {
    if (isConnected) {
      console.log('agent_create', "开始录音")
      NativeModules.Agent.startInteractive();
      NativeModules.Agent.enqueuePlayAgentInteraction();
      startRecord([]);
    }
  }, [isConnected]);

  // 监听文本消息
  useEffect(() => {
    const messageListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.TEXT_MESSAGE, (message: string) => {
      // console.log('rn receive text message', message);
      parseMessage(message)
    });
    return () => {
      messageListener.remove();
    };
  }, []);

  // Add this effect to sync ref with state
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // 上传搜索场景事件
  const sendSearchScentEvent = () => {
    const messageId = Date.now().toString();
    messageTypeMap.current.set(messageId, 'ChatXmlyAgentScene');
    let event = createSceneEvent(dialogId, messageId, {
      agentId: "3",
      functionAgentId: "10011",
      scene: "IOVSearch"
    });
    let context = createEventContext(items);
    let searchSceneEvent = JSON.stringify({ event, context });
    console.log('sendAgentScentEvent', searchSceneEvent);
    NativeModules.Log.d('airadio_create', "sendAgentScentEvent: " + searchSceneEvent);
    NativeModules.Agent.setCurrentDialogID(dialogId)
    NativeModules.Agent.sendTextMessage(searchSceneEvent)
  }

  // 上传创建电台场景事件
  const sendCreateRadioScentEvent = () => {
    const messageId = Date.now().toString();
    messageTypeMap.current.set(messageId, 'ChatXmlyAgentScene');
    let event = createSceneEvent(dialogId, messageId, {
      agentId: "3",
      functionAgentId: "10010",
      scene: "IOVAIRadio"
    });
    let context = createEventContext();
    let createRadioSceneEvent = JSON.stringify({ event, context });
    console.log('sendCreateRadioScentEvent', createRadioSceneEvent);
    NativeModules.Agent.setCurrentDialogID(dialogId)
    NativeModules.Agent.sendTextMessage(createRadioSceneEvent)
  }

  // 上传 SpeechRecognize Event
  const sendSpeechRecognizeEvent = (items: Item[]) => {
    const messageId = Date.now().toString();
    messageTypeMap.current.set(messageId, 'SpeechRecognize');
    let event = createSpeechRecognizeEvent(dialogId, messageId);

    let contextPlaylist: any[] = [];
    if (itemsRef.current && itemsRef.current.length > 0) {
      itemsRef.current.forEach(item => {
        if (item.itemType === 'track' || item.itemType === 'fragment') {
          contextPlaylist.push({
            itemType: item.itemType,
            id: item.id,
            title: item.title,
            albumId: item.albumId,
            albumTitle: item.albumTitle
          });
        } else if (item.itemType === 'album') {
          contextPlaylist.push({
            itemType: item.itemType,
            id: item.id,
            title: item.title,
            trackId: item.trackId,
            trackTitle: item.trackTitle
          });
        }
      });
    }

    let context = createEventContext(contextPlaylist);
    let speechRecognizeEvent = JSON.stringify({ event, context });
    NativeModules.Log.d('airadio_create', "sendSpeechTextQueryEvent: " + speechRecognizeEvent);
    NativeModules.Agent.setCurrentDialogID(dialogId)

    if (NativeModules.Agent && typeof NativeModules.Agent.enqueueTextMessage == 'function') {
        NativeModules.Agent.enqueueTextMessage(speechRecognizeEvent)
    }else {
        NativeModules.Agent.sendTextMessage(speechRecognizeEvent)
    }

  }

  // 上传 SpeechRecognizeEnded Event
  const sendSpeechRecognizeEndedEvent = () => {
    const messageId = Date.now().toString();
    messageTypeMap.current.set(messageId, 'SpeechRecognizeEnded');
    let event = createSpeechRecognizeEndedEvent(dialogId, Date.now().toString());
    let context = createEventContext();
    let speechRecognizeEndedEvent = JSON.stringify({ event, context });
    console.log('sendSpeechRecognizeEndedEvent', speechRecognizeEndedEvent);
  }

  // 上传文本查询
  const sendSpeechTextQueryEvent = (text: string) => {
    const messageId = Date.now().toString();
    messageTypeMap.current.set(messageId, 'SpeechTextQuery');
    let event = createSpeechTextQueryEvent(dialogId, messageId, text);
    let contextPlaylist: any[] = [];
    if (itemsRef.current && itemsRef.current.length > 0) {
      itemsRef.current.forEach(item => {
        if (item.itemType === 'track' || item.itemType === 'fragment') {
          contextPlaylist.push({
            itemType: item.itemType,
            id: item.id,
            title: item.title,
            albumId: item.albumId,
            albumTitle: item.albumTitle
          });
        } else if (item.itemType === 'album') {
          contextPlaylist.push({
            itemType: item.itemType,
            id: item.id,
            title: item.title,
            trackId: item.trackId,
            trackTitle: item.trackTitle
          });
        }
      });
    }
    let context = createEventContext(contextPlaylist);
    let speechTextQueryEvent = JSON.stringify({ event, context });
    console.log('sendSpeechTextQueryEvent', speechTextQueryEvent);
    NativeModules.Agent.setCurrentDialogID(dialogId)
    NativeModules.Log.d('airadio_create', "sendSpeechTextQueryEvent: " + speechTextQueryEvent);
    NativeModules.Agent.sendTextMessage(speechTextQueryEvent)
  }
  // 开始录音
  const startRecord = (items: Item[]) => {
    console.log('1->开始录音');
    if (isRecording.current) {
      console.log('1->正在录音，不重复录音');
      return;
    }
    isRecording.current = true;
    
    // 清除之前的定时任务
    if (recordTimeoutRef.current) {
      clearTimeout(recordTimeoutRef.current);
      recordTimeoutRef.current = null;
    }

    if (!isRecorded.current) {
        NativeModules.Log.d('airadio_create', "开启定时任务");
        // 创建15秒定时任务
        recordTimeoutRef.current = setTimeout(() => {
          NativeModules.Log.d('airadio_create', "录音超时15秒，自动关闭对话框");
          handleCloseDialog();
        }, 18000);
    }
    
    sendSpeechRecognizeEvent(itemsRef.current)
    NativeModules.Agent.startRecord();
    setRecognizeResult('')
  };


  // 结束录音
  const stopRecord = () => {
    if (!isRecording.current) {
      console.log('已经结束录音，不重复结束录音');
      return;
    }
    isRecording.current = false;
    console.log('结束录音');
    NativeModules.Log.d('airadio_create', "结束录音");
    NativeModules.Agent.stopRecord();

  };


  // 处理播放逻辑
  const handlePlay = (item: Item) => {
    NativeModules.Log.d('airadio_create', "itemtype: " + item.itemType);
    if (contentTypeRef.current === 'searchAlbum') {
      if (NativeModules.RNAudioPlayer && typeof NativeModules.RNAudioPlayer.playWithAlbum2 == 'function') {
          NativeModules.RNAudioPlayer.playWithAlbum2(item.id, null, true).then((res: any) => {
            NativeModules.Log.d('airadio_create', "enqueuePlayAlbum: " + res);
            console.log('playWithAlbum success', res)
          })
      } else {
          NativeModules.RNAudioPlayer.playWithAlbum(item.id, null).then((res: any) => {
            NativeModules.Log.d('airadio_create', "enqueuePlayAlbum: " + res);
            console.log('playWithAlbum success', res)
          })
      }
    } else if (contentTypeRef.current === 'oneKeyListen') {
      if (NativeModules.RNAudioPlayer && typeof NativeModules.RNAudioPlayer.playWidthTracks2 == 'function') {
        NativeModules.RNAudioPlayer.playWidthTracks2(item.id, item.albumId, trackIds.current, null, true).then((res: any) => {
          NativeModules.Log.d('airadio_create', "playWidthTracks: " + res);
          console.log('playWithTrack success', res)
        })
      } else {
        NativeModules.RNAudioPlayer.playWidthTracks(item.id, item.albumId, trackIds.current, null).then((res: any) => {
          NativeModules.Log.d('airadio_create', "playWidthTracks: " + res);
          console.log('playWithTrack success', res)
        })
      }
    } else if (contentTypeRef.current === 'aiSearch') {
      if (item.itemType === 'album') {
        if (NativeModules.RNAudioPlayer && typeof NativeModules.RNAudioPlayer.playWithAlbum2 == 'function') {
            NativeModules.RNAudioPlayer.playWithAlbum2(item.id, null, true).then((res: any) => {
              console.log('playWithAlbum success', res)
            })
        }else {
            NativeModules.RNAudioPlayer.playWithAlbum(item.id, null).then((res: any) => {
              console.log('playWithAlbum success', res)
            })
        }
      } else if (item.itemType === 'track' || item.itemType === 'fragment') {
        if (NativeModules.RNAudioPlayer && typeof NativeModules.RNAudioPlayer.playWithTrack2 == 'function') {
            NativeModules.RNAudioPlayer.playWithTrack2(item.id, item.albumId, null, true).then((res: any) => {
              console.log('playWithTrack success', res)
            })
        } else {
            NativeModules.RNAudioPlayer.playWithTrack(item.id, item.albumId, null).then((res: any) => {
              console.log('playWithTrack success', res)
            })
        }

      }
    } else {
      NativeModules.Log.d('airadio_create', "itemType is not album or track");
      console.log('itemType is not album or track', item)
    }
    handleCloseDialog()
  }

  // 解析Directive消息
  const parseMessage = (message: string) => {
    try {
      const { directive } = JSON.parse(message);
      let serverDialogId = directive.dialogId;
      if (dialogId !== serverDialogId) {
        console.log('dialogId !== serverDialogId', dialogId, serverDialogId)
        return;
      }
      switch (directive.name) {
        case 'PlayList':
          NativeModules.Log.d('airadio_create', "触发 PlayList");
          // 1.解析contentType
          setContentType(directive.payload.contentType)
          contentTypeRef.current = directive.payload.contentType
          // 2.解析items
          if (directive.payload.items && directive.payload.items.length > 0) {
            setItems(directive.payload.items);
            itemsRef.current = directive.payload.items; // Update ref immediately

            let ids = ""
            directive.payload.items.forEach((item: Item) => {
              ids += item.id + ","
            })
            trackIds.current = ids.slice(0, -1)
          }
          // 3.解析command
          if (directive.payload.command.includes('play') && directive.payload.items && directive.payload.items.length > 0) {
            handlePlay(directive.payload.items[0])
          }

          // setState('listening')
          // startRecord(itemsRef.current)

          playListRecordMessageId.current = directive.messageId;

          // 清除录音超时定时任务
          if (recordTimeoutRef.current) {
            clearTimeout(recordTimeoutRef.current);
            recordTimeoutRef.current = null;
            NativeModules.Log.d('airadio_create', "收到识别结果，清除录音超时定时任务");
          }
          isRecorded.current = true;
          
          break
        case 'WrittenAnswer':
          setState('replying')
          if (params?.scene === '2') {
            // AI搜索场景
            setIsShow(true)
            if (replayMessageId.current && replayMessageId.current == directive.messageId) {
              setReply(prev => prev + directive.payload.text)
            }else {
              setReply(directive.payload.text)
            }

            replayMessageId.current = directive.messageId
            setShowContentComponent(true)
            setShowChatComponent(true)
            setShowCreateRadioComponent(false)
          } else if (params?.scene === '1') {
            writeMessageMap.current.set(directive.messageId, "WrittenAnswer")
            // 创建电台场景
            // setShowChatComponent(false)
            // setShowContentComponent(false)
            // setShowCreateRadioComponent(true)
          }
          break
        case 'Suggestions':
          setSuggestions(directive.payload.suggestions)
          break
        case 'RecognizeResult':
          setState('listening')
          setRecognizeResult(directive.payload.text);
          
          // 清除录音超时定时任务
          if (recordTimeoutRef.current) {
            clearTimeout(recordTimeoutRef.current);
            recordTimeoutRef.current = null;
            NativeModules.Log.d('airadio_create', "收到识别结果，清除录音超时定时任务");
          }
          if (params?.scene === '2') {
            isRecorded.current = true;
          }
          break
        case 'StartCapture':
          console.log('StartCapture')
          setState('listening')
          startRecord(itemsRef.current)
          break
        case 'StopCapture':
          console.log('StopCapture')
          stopRecord()
          setState('thinking')
          break
        case 'Select':
          const seq = directive.payload.seq
          console.log('Select====>', seq)
          handlePlay(itemsRef.current[seq - 1])
          break
        case 'Intent':
          console.log('Intent')
          if (params?.scene === '1') {
            // 创建电台场景
            const intent = directive.payload.intent
            if (intent === 'GENERATE_AI_RADIO') {
              setIsShow(true)
              setShowChatComponent(false)
              setShowContentComponent(false)
              setShowCreateRadioComponent(true)
            }
          }
          break
        case 'Error':
          console.log('Error')
          break
        case 'Noop':
          console.log('Noop')
          const messageId = directive.messageId;
          const type = messageTypeMap.current.get(messageId);
          const writtenAnswerType = writeMessageMap.current.get(messageId);

          NativeModules.Log.d('airadio_create', "Noop, messageId:" + messageId + ", type:" + type);

          console.log('Noop, messageId:', messageId, 'type:', type);
          messageTypeMap.current.delete(messageId);
          writeMessageMap.current.delete(messageId);

          if (playListRecordMessageId.current && playListRecordMessageId.current == messageId) {
            NativeModules.Log.d('airadio_create', "多轮对话命中。。。");
            setState('listening')
            startRecord(itemsRef.current)
          } else {
            if (type === 'ChatXmlyAgentScene') {
              // 
            } else if (type === 'SpeechRecognize') {
              if (writtenAnswerType === 'WrittenAnswer' && params?.scene === '1') {
                setState('listening')
                startRecord(itemsRef.current)
              }else {
                setState('replying')
                setRecognizeResult('')
              }
              // startRecord(itemsRef.current)
            } else if (type === 'SpeechTextQuery') {
              // console.log('SpeechTextQuery====>', currentLabelRef.current)
              // setRecognizeResult(currentLabelRef.current || '')
              // setState('thinking')
            }
          }
          break
        default:
          console.warn(`unknown directive name: ${directive.name}`);
          break
      }
    } catch (error) {
      console.error('Failed to parse message:', error);
    }
  };

  const handleCloseDialog = () => {
    if (params?.scene === '1' && showCreateRadioComponent) {
      return;
    }
    NativeModules.Agent.stopInteractive();
    AgentDialogManager.hide()
  }

  const closeCreateAiRadioDialog = () => {
    NativeModules.Agent.stopInteractive();
    AgentDialogManager.hide()
  }

  // 渲染 UI
  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="fade"
      onRequestClose={() => handleCloseDialog()}
    >
      <View style={[styles.backdrop]}>
        {/* 遮罩层，点击关闭 */}
        <TouchableWithoutFeedback onPress={() => handleCloseDialog()}>
          <View style={[styles.overlay]} />
        </TouchableWithoutFeedback>
        {/* 弹窗内容，不响应关闭事件 */}
        <View style={[styles.cardContainer,
        { borderRadius: xmCarUIFix(isShow ? 12 : 80) },
        { backgroundColor: theme.agent_dialog_bg_color },
        // { left: isShow ? 0 :560 },
        // { alignSelf:isShow? 'center':'flex-start',}
        ]} >
          {/* 上半部分：聊天组件 */}
          {showChatComponent && (<View style={[styles.chatSection]}>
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
              titleList={state === 'suggestion' ? sugTitles : []}
              isShow={isShow}
            />
          </View>)}

          {/* 下半部分：内容反馈组件，根据state动态切换 */}
          {showContentComponent && (<View style={[styles.contentSection]}>
            <ContentComponent
              contentType={contentType}
              icon={ai_icon}
              title={recognizeResult}
              reply={reply}
              albumItems={items}
              trackItems={items}
              aiSearchItems={items}
              actionButtons={actionButtons}
              onItemPress={handlePlay}
            />
          </View>)}
          {/* 创建电台组件 */}
          {showCreateRadioComponent && (<View style={styles.createRadioSection}>
            <CreateRadioComponent
              onCancel={closeCreateAiRadioDialog} />
          </View>)}

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    paddingTop: xmCarUIVSpace(20),
    // position: 'relative',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0)',
    zIndex: 1,
  },
  cardContainer: {
    maxWidth: xmCarUIFix(1300),
    marginHorizontal:40,
    alignSelf: 'center',
    zIndex: 2,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#3146AC',
        shadowOffset: { width: 0, height: xmCarUIFix(4) },
        shadowOpacity: 0.18,
        shadowRadius: xmCarUIFix(20),
      },
      android: {
        elevation: xmCarUIFix(4),
      },
    }),
  },
  chatSection: {
    alignSelf: 'center',
    maxWidth: xmCarUIFix(800)
  },
  contentSection: {
    maxHeight: xmCarUIFix(1100),
    paddingLeft: xmCarUIVSpace(70),
    paddingRight: xmCarUIVSpace(70),
  },
  createRadioSection: {
    height: xmCarUIFix(280),
  },
});


export default Agent;