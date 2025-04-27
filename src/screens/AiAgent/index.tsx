import React, { useState, useEffect } from 'react';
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
  const [state, setState] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [dialogParams, setDialogParams] = useState<DialogParams>({ scene: "2" });
  const { containerWidth } = useContainerSize();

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
    const connectErrorListener = DeviceEventEmitter.addListener(AI_AGENT_EVENTS.CONNECT_ERROR, (errCode: int) => {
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

  const renderContent = () => {
    switch (state) {
      case 'thinking':
        return (
          <>
            <Text style={styles.message}>{message}</Text>
            <Text style={styles.text}>思考中...</Text>
          </>
        );
      case 'listening':
      default:
        return <Text style={styles.text}>聆听中...</Text>;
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
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
            <View style={[styles.content, { width: containerWidth * 0.3, height: containerWidth * 0.3 }]}>
              {renderContent()}
              <Text style={styles.text}>内容反馈区</Text>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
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
});

export default AiAgent;