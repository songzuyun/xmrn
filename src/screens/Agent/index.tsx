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
import { AI_CHANNEL_STATUS, FRAMEWORK_STATUS, useWebSocket, useCurrentRadioID, useAiChannelInfoStatus, useIsConnected } from '../../context/webSocketService';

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

const dialogId = Date.now().toString()

const Agent: React.FC<{ params?: AgentParams }> = ({ params }) => {
  const theme = useContext(ThemeContext);
  const [isShow, setIsShow] = useState(false);
  const [visible, setVisible] = useState<boolean>(true);
  const [state, setState] = useState<'thinking' | 'listening' | 'suggestion' | 'replying'>('suggestion');
  const [recognizeResult, setRecognizeResult] = useState<string>('');
  const [reply, setReply] = useState<string>('');
  const [items, setItems] = useState<Item[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [sugTitles, setSugTitles] = useState<string[]>([]);
  const [contentType, setContentType] = useState<string>('');

  const { containerWidth } = useContainerSize();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const stateRef = useRef(state);
  const [isSuggestionsFetched, setIsSuggestionsFetched] = useState(false);
  const [showChatComponent, setShowChatComponent] = useState<boolean>(true);
  const [showContentComponent, setShowContentComponent] = useState<boolean>(false);
  const [showCreateRadioComponent, setShowCreateRadioComponent] = useState<boolean>(false);
  const { createAiChannel, connect, updateAIChannelStatus } = useWebSocket()
  const createRadioID = useCurrentRadioID();
  const aiChannelInfoStatus = useAiChannelInfoStatus();
  const isConnected = useIsConnected();

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Add logging for createRadioID changes
  useEffect(() => {
    console.log('airadio_create', "Agent component createRadioID changed:", createRadioID);
  }, [createRadioID]);

  // Add logging for aiChannelInfoStatus changes
  useEffect(() => {
    console.log('airadio_create', "Agent component aiChannelInfoStatus changed:", aiChannelInfoStatus);
  }, [aiChannelInfoStatus]);

  // track
  const handleTrackActionPress = useCallback((label: string) => {
    // 处理点击逻辑
    console.log(`点击了: ${label}`);
    sendSpeechTextQueryEvent(label)
  }, []);

  const trackActions: ItemActionButton[] = useMemo(
    () =>
      suggestions.map(label => ({
        label,
        onPress: () => handleTrackActionPress(label),
      })),
    [suggestions, handleTrackActionPress]
  );

  // album
  const handleAlbumActionPress = useCallback((label: string) => {
    // 处理点击逻辑
    console.log(`点击了: ${label}`);
    sendSpeechTextQueryEvent(label)

  }, []);

  const albumActions: ActionButton[] = useMemo(
    () =>
      suggestions.map(label => ({
        label,
        onPress: () => handleAlbumActionPress(label),
      })),
    [suggestions, handleAlbumActionPress]
  );

  // aiSearch
  const handleAiSearchActionPress = useCallback((label: string) => {
    // 处理点击逻辑
    console.log(`点击了: ${label}`);
    sendSpeechTextQueryEvent(label)
  }, []);

  const aiSearchActions: ItemActionButton[] = useMemo(
    () =>
      suggestions.map(label => ({
        label,
        onPress: () => handleAiSearchActionPress(label),
      })),
    [suggestions, handleAiSearchActionPress]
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
    if (aiChannelInfoStatus === AI_CHANNEL_STATUS.LOADED && visible) {
      console.log('airadio_create', "关闭创建电台弹窗。。。")
      console.log('airadio_create', "createRadioID value:", createRadioID)
      console.log('airadio_create', "aiChannelInfoStatus:", aiChannelInfoStatus)
      console.log('airadio_create', "visible:", visible)
      AgentDialogManager.hide()
      NativeModules.Log.d("airadio_create", "Agent弹窗关闭，跳转播放页 createRadioID: " + createRadioID)
      if (createRadioID) {
        params?.navigation?.navigate('AIChannelPlayerPage', { "source": "create_radio", "sourceRadioId": createRadioID });
      } else {
        console.log('airadio_create', "Warning: createRadioID is empty when trying to navigate");
      }
    }
  }, [aiChannelInfoStatus, createRadioID, visible])

  // 初始化连接层SDK，监听连接状态
  useEffect(() => {
    if (params?.scene === '1') {
      updateAIChannelStatus(AI_CHANNEL_STATUS.LOADING)
      console.log('airadio_create', "进入创建电台。。。。。")
      createAiChannel();
      NativeModules.Agent.startInteractive();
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
    };
  }, []);


  useEffect(() => {
    if (isConnected) {
      console.log('agent_create', "开始录音")
      NativeModules.Agent.startInteractive();
      startRecord([]);
    }
  }, [isConnected]);

  // 监听文本消息
  useEffect(() => {
    const messageListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.TEXT_MESSAGE, (message: string) => {
      // console.log('rn receive text message', message);
      console.log('agent_create', "收到message1111: " + message)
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

  // 上传文本查询
  const sendSpeechTextQueryEvent = (text: string) => {
    let event = createSpeechTextQueryEvent(dialogId, Date.now().toString(), text);
    let context = createEventContext();
    let speechTextQueryEvent = JSON.stringify({ event, context });
    console.log('sendSpeechTextQueryEvent', speechTextQueryEvent);
    NativeModules.Agent.sendTextMessage(speechTextQueryEvent)
  }
  // 开始录音
  const startRecord = (items: Item[]) => {
    console.log('1->开始录音');
    sendSpeechRecognizeEvent(items)
    NativeModules.Agent.startRecord();
    setRecognizeResult('')
  };

  const handleCloseDialog = () => {
    NativeModules.Agent.stopInteractive();
    AgentDialogManager.hide()
  }

  // 结束录音
  const stopRecord = () => {
    console.log('结束录音');
    sendSpeechRecognizeEndedEvent()
    NativeModules.Agent.stopRecord();
  };


  // 处理播放逻辑
  const handlePlay = (item: Item) => {
    if (item.itemType === 'album') {
      NativeModules.RNAudioPlayer.playWithAlbum(item.id, 'agent').then((res: any) => {
        console.log('playWithAlbum success', res)
      })
    } else if (item.itemType === 'track' || item.itemType === 'fragment') {
      NativeModules.RNAudioPlayer.playWithTrack(item.id, item.albumId, 'agent').then((res: any) => {
        console.log('playWithTrack success', res)
      })
    } else {
      console.log('itemType is not album or track', item)
    }
    handleCloseDialog()
  }

  // 解析Directive消息
  const parseMessage = (message: string) => {
    try {
      const { directive } = JSON.parse(message);
      switch (directive.name) {
        case 'PlayList':
          // 1.解析contentType
          setContentType(directive.payload.contentType)
          // 2.解析items
          if (directive.payload.items && directive.payload.items.length > 0) {
            setItems(directive.payload.items)
          }
          // 3.解析command
          if (directive.payload.command.includes('play') && directive.payload.items && directive.payload.items.length > 0) {
            handlePlay(directive.payload.items[0])
          }
          break
        case 'WrittenAnswer':
          setState('replying')
          setIsShow(true)
          if (params?.scene === '2') {
            // AI搜索场景
            setReply(directive.payload.text)
            setShowContentComponent(true)
            setShowChatComponent(true)
            setShowCreateRadioComponent(false)
          } else if (params?.scene === '1') {
            // 创建电台场景
            setShowChatComponent(false)
            setShowContentComponent(false)
            setShowCreateRadioComponent(true)
          }
          break
        case 'Suggestions':
          setSuggestions(directive.payload.suggestions)
          break
        case 'RecognizeResult':
          setState('listening')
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
      <View style={[styles.backdrop, { justifyContent: isShow ? 'center' : 'flex-start' }]}>
        {/* 遮罩层，点击关闭 */}
        <TouchableWithoutFeedback onPress={() => handleCloseDialog()}>
          <View style={[styles.overlay]} />
        </TouchableWithoutFeedback>
        {/* 弹窗内容，不响应关闭事件 */}
        <View style={[styles.cardContainer,
        { borderRadius: xmCarUIFix(isShow ? 20 : 80) },
        { backgroundColor: theme.agent_dialog_bg_color }
        ]} >
          {/* 上半部分：聊天组件 */}

          {showChatComponent && (<View style={[styles.chatSection,isShow ? { width: xmCarUIFix(800) } : null]}>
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
              onItemPress={handlePlay}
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
    paddingTop: xmCarUIVSpace(60)
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: 1,
  },
  cardContainer: {
    maxWidth: xmCarUIFix(1300),
    alignSelf: 'center',
    zIndex: 2,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#3146AC',
        shadowOffset: { width: 0, height: xmCarUIFix(4) },
        shadowOpacity: 0.18,
        shadowRadius: xmCarUIFix(40),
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
    maxHeight: xmCarUIFix(656),
    paddingLeft: xmCarUIVSpace(70),
    paddingRight: xmCarUIVSpace(70),
  },
  createRadioSection: {
    width: '100%',
    padding: xmCarUIVSpace(16),
    height: xmCarUIFix(300),
  },
});


export default Agent;