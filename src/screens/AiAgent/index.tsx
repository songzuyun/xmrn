import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Platform,
  DeviceEventEmitter,
  TouchableWithoutFeedback,
  NativeModules,
  TouchableOpacity,
  Image
} from 'react-native';
import { useContainerSize } from '../../context/ContainerSizeContext';
import ai_icon from '../../appImages/ai_icon';
import ListeningIndicator from './components/ListeningIndicator';
import ThinkingIndicator from './components/ThinkingIndicator';
import TrackRecommendationList, { Track, TrackActionButton } from './components/TrackRecommendationList';
import AlbumRecommendationList, { ActionButton, Album } from './components/AlbumRecommendationList';
import SuggestionIndicator from './components/SuggestionIndicator';
import tracksData from '../../mocks/agent_search_tracks.json';
import albumsData from '../../mocks/agent_search_albums.json';
import AiRecommendationList from './components/AiRecommendationList';

// 定义 tracks.json 中数据的类型
interface TrackData {
  id: number;
  cover: string;
  title: string;
  album: string;
  duration: string;
  category: string;
  isVip?: boolean;
  showPlay?: boolean;
}

// 定义 albums.json 中数据的类型
interface AlbumData {
  id: number;
  cover: string;
  title: string;
  isVip?: boolean;
  showPlay?: boolean;
}

export const AI_AGENT_EVENTS = {
  SHOW: 'showAiAgentDialog',
  HIDE: 'hideAiAgentDialog',
  CONNECT_STATE: 'reeceiveConnectState',
  CONNECT_ERROR: 'reeceiveConnectError',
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

interface DirectiveMessage {
  directive: Directive;
}

const AiAgent = () => {
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<'thinking' | 'listening' | 'suggestion' | 'album' | 'track' | 'aiSearch'>('aiSearch');
  const [message, setMessage] = useState<string>('理财如何入门');
  const [dialogParams, setDialogParams] = useState<DialogParams>({ scene: "2" });
  const { containerWidth } = useContainerSize();

  // 使用src/mocks/agent_search_tracks.json 中的数据
  const mockTracks: Track[] = tracksData.tracks.map((track: TrackData) => ({
    ...track,
    cover: require('../../images/img_album.png'),
  }));

  const mockTrackActions: TrackActionButton[] = [
    { label: '简单快速进入1的推荐专辑', onPress: () => { } },
    { label: '股市投资相关的专辑', onPress: () => { } },
  ];

  // 使用 src/mocks/agent_search_albums.json 中的数据
  const mockAlbums: Album[] = albumsData.albums.map((album: AlbumData) => ({
    ...album,
    cover: require('../../images/img_album.png'),
  }));

  const mockAlbumActions: ActionButton[] = [
    { label: '简单快速进入1的推荐专辑', onPress: () => { } },
    { label: '股市投资相关的专辑', onPress: () => { } },
  ];

  useEffect(() => {
    // 用于存储消息片段的引用
    let message = '';

    // ai agent 弹窗显示监听器
    const showListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.SHOW, (params: DialogParams = {}) => {
      console.log('ai agent show with params:', params);
      setVisible(true);
      setDialogParams(params);
      // 显示时重置消息
      message = '';
      // 调用 Native 方法初始化 SDK
      try {
        NativeModules.AiAgent.init()
          .then(() => {
            console.log('AI Agent initialized successfully');
            NativeModules.AiAgent.connect()
          })
          .catch((error: Error) => {
            console.error('Failed to initialize AI Agent:', error);
          });
      } catch (error) {
        console.error('Error calling init AI Agent:', error);
      }
    });

    // ai agent 弹窗隐藏监听器
    const hideListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.HIDE, () => {
      console.log('ai agent hide');
      setVisible(false);
      // 隐藏时重置消息
      message = '';
    });

    // ai agent 连接状态监听器
    const connectStateListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.CONNECT_STATE, (result: boolean) => {
      console.log('ai agent connect state', result);
      if (result) {
        // 连接成功
      }
    });

    // ai agent 连接失败监听器
    const connectErrorListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.CONNECT_ERROR, (errCode: number) => {
      console.log('ai agent connect error', errCode);
    });

    // ai agent 收到文本消息监听器
    const textMessageListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.TEXT_MESSAGE, (message: string) => {
      console.log('ai agent receive text message', message);
    });

    // ai agent 收到二进制消息监听器
    const binaryMessageListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.BINARY_MESSAGE, (message: string) => {
      console.log('ai agent receive binary message', message);
    });


    // 解析 ai agent 消息
    const handleMessage = (message: string) => {
      try {
        const messageData: DirectiveMessage = JSON.parse(message);
        const { directive } = messageData;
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
            // 识别结果，直接替换显示，会有多次回调
            console.log('RecognizeResult');
            setMessage(directive.payload.text);
            break;
          case 'StartCapture':
            // 开始录音采集
            console.log('StartCapture')
            break
          case 'StopCapture':
            // 停止录音采集
            console.log('StopCapture')
            break
          case 'CollectInformation':
            // 收集信息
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
        setState('listening');
        setMessage('');
        // 发生错误时重置消息
        message = '';
      }
    };

    // 组件卸载时移除监听
    return () => {
      showListener.remove();
      hideListener.remove();
      connectStateListener.remove();
      connectErrorListener.remove();
      textMessageListener.remove();
      binaryMessageListener.remove();
      message = '';

      setDialogParams({});
    };
  }, []);

  const handleBackdropPress = () => {
    setVisible(false);
  };

  // 开始录音事件处理
  const handleStartRecording = () => {
    // TODO: 实现录音逻辑
    console.log('开始录音');
    NativeModules.AiAgent.startRecord();
  }

  // 结束录音事件处理
  const handleStopRecording = () => {
    console.log('结束录音');
    NativeModules.AiAgent.stopRecord();
  }

  const renderContent = () => {
    switch (state) {
      case 'thinking':
        return (
          <ThinkingIndicator icon={ai_icon} text={message} subtitle="思考中..." />
        );
      case 'listening':
        return (
          <ListeningIndicator icon={ai_icon} text="聆听中..." />
        );
      // 其他状态...
      default:
        return <></>;
    }
  };

  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => setVisible(false)}
    >
      <View style={styles.backdrop}>
        <TouchableWithoutFeedback onPress={handleBackdropPress}>
          <View style={styles.backdropTouchable}>
            {state === 'thinking' && (
              <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
                <ThinkingIndicator icon={ai_icon} text={message} subtitle="思考中..." />
              </TouchableWithoutFeedback>
            )}
            {state === 'listening' && (
              <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
                <ListeningIndicator icon={ai_icon} text="聆听中..." />
              </TouchableWithoutFeedback>
            )}
            {state === 'suggestion' && (
              <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
                <SuggestionIndicator
                  icon={ai_icon}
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
                <AlbumRecommendationList
                  icon={ai_icon}
                  title="推荐一些悬疑小说"
                  albums={mockAlbums}
                  actions={mockAlbumActions}
                />
              </View>
            )}
            {state === 'track' && (
              <View onStartShouldSetResponder={() => true} onTouchEnd={e => e.stopPropagation()}>
                <TrackRecommendationList
                  icon={ai_icon}
                  title="推荐一些播客节目"
                  tracks={mockTracks}
                  actions={mockTrackActions}
                />
              </View>
            )}
            {state === 'aiSearch' && (
              <View onStartShouldSetResponder={() => true} onTouchEnd={e => e.stopPropagation()}>
                <AiRecommendationList
                  icon={ai_icon}
                  title="理财如何入门"
                  info="理财入门需要​​系统学习+实践​​，从底层逻辑到具体操作逐步掌握。以下是一份适合新手的​​零基础理财入门指南​​，涵盖核心概念、步骤和避坑建议，帮你少走弯路！
明确目标，建立正确的金钱观​​​​：
 短期（1年内）：比如存够3-6个月应急金。
 中期（3-5年）：买房首付、教育基金。
 长期（10年以上）：养老、财富增值。"
                  albums={mockAlbums}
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

export default AiAgent;