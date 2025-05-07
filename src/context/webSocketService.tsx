import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { DeviceEventEmitter, NativeModules } from 'react-native';
import { GET_AICHANNEL_PAGE_SOURCE, RADIO_TYPE, useAIChannelInfoQuery } from '../models/AIChannelInfoQuery';
import useAIChannel, { AIChannelItem } from '../models/AIChannel';
import { createSceneEvent, createEventContext, createPlayEvent } from '../utils/AgentUtil';
import { ImageDirective, PlayUrlDirective, WrittenAnswerDirective } from '../types/directive';

export const WEBSOCKET_STATE = {
    CONNECT_STATE: 'receiveConnectState',
    CONNECT_ERROR: 'receiveConnectError',
    TEXT_MESSAGE: 'receiveTextMessage',
    BINARY_MESSAGE: 'receiveBinaryMessage',
  } as const;

interface WebSocketContextType {
  connect: () => void;
  disconnect: () => void;
  sendEvent: (event: string) => void;
  createAiChannelEvent: (event: string) => void;
  getPlayInfoEvent: (id: string, radioId: string, episodeId: string) => void;
  updateAiChannelEvent: (event: string) => void;
}

export const FRAMEWORK_STATUS = {
    AICHANNEL_IDEL:1,
    AICHANNEL_UPDATING: 2,
    AICHANNEL_CREATING:3,
    AICHANNEL_UPDAT_COMPLETE: 4,
    AICHANNEL_CREATE_COMPLETE: 5,
    AICHANNEL_GET_PLAY_INFOING: 6,
    AICHANNEL_GET_PLAY_INFO_COMPLETE: 7,
    AICHANNEL_FAIL: 8,
} as const;

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // const { loadAIChannelFrameWorkInfo, fetchAIChannels, loadMoreAIChannels } = useAIChannelInfoQuery();
  const [myListPageNo, setMyListPageNo] = useState<number>(1);
  const [recommendListPageNo, setRecommendListPageNo] = useState<number>(1);
  const [myList, setMyList] = useState<AIChannelItem[]>([]);
  const [recommendList, setRecommendList] = useState<AIChannelItem[]>([]);

  const [currentAIChannelItem, setCurrentAIChannelItem] = useState<AIChannelItem>({} as AIChannelItem);

  let agentWorking: boolean = false
  let aiChannelWorking: boolean = false

  let aiChannelState: number = FRAMEWORK_STATUS.AICHANNEL_IDEL

  let createRadioID: string = ""

  let playInfoID: string = ""
  let playInfoRadioID: string = ""
  let playInfoEpisodeID: string = ""

  let createAIChannelDialogId: string | null = null
  let createAIChannelMessageId: string | null = null

  let getPlayInfoDialogId: string | null = null
  let getPlayInfoMessageId: string | null = null

  let updateAIChannelDialogId: string | null = null
  let updateAIChannelMessageId: string | null = null

  const connect = useCallback(() => {
    NativeModules.Log.d("airadio_create", '当前连接状态: ' + NativeModules.Agent.isConnected())
    if (!NativeModules.Agent.isConnected()) {
      NativeModules.Log.d("airadio_create", '发起websocket连接')
      NativeModules.Agent.connect();
    }else {
      sendTypeEvent()
    }
  }, []);

  const sendEvent = useCallback((event: string) => {
    NativeModules.Agent.sendEvent(event);
  }, []);

  const disconnect = useCallback(() => {
    NativeModules.Agent.disconnect();
  }, []);

  const createAiChannel = useCallback(() => {
    aiChannelWorking = true
    aiChannelState = FRAMEWORK_STATUS.AICHANNEL_CREATING
    connect();
}, []);

  const createAiChannelEvent = () => {
    createAIChannelDialogId = Date.now().toString()
    createAIChannelMessageId = Date.now().toString();
    let sceneEvent = createSceneEvent(createAIChannelDialogId, createAIChannelMessageId, {
        agentId: "3",
        functionAgentId: "10010",
        scene: "CreateAIRadio"
      });
      let context = createEventContext();
      let contextSceneEvent = JSON.stringify({ event: sceneEvent, context });
      console.log('sendAgentScentEvent', contextSceneEvent);
      NativeModules.Log.d("airadio_create", "sendAgentScentEvent: " + contextSceneEvent)
      NativeModules.Agent.sendTextMessage(contextSceneEvent)
  };

  const getPlayInfo = useCallback((id: string, radioId: string, episodeId: string) => {
    aiChannelWorking = true
    aiChannelState = FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING
    playInfoID = id
    playInfoRadioID = radioId
    playInfoEpisodeID = episodeId
    connect();
  }, []);

  const getPlayInfoEvent = (id: string, radioId: string, episodeId: string) => {
    getPlayInfoDialogId = Date.now().toString()
    getPlayInfoMessageId = Date.now().toString();
    let context = createEventContext();
    let playEvent = createPlayEvent(getPlayInfoDialogId, getPlayInfoMessageId, id, radioId, episodeId);
    let contextPlayEvent = JSON.stringify({ event: playEvent, context });
    NativeModules.Agent.sendTextMessage(contextPlayEvent)
  }

  const updateAiChannel = useCallback((radioId: string) => {
    aiChannelState = FRAMEWORK_STATUS.AICHANNEL_UPDATING
    createRadioID = radioId
    connect();
  }, []);

  const updateAiChannelEvent = (radioId: string) => {
    aiChannelWorking = true
    NativeModules.Log.d("airadio_create", "更新AI电台: " + radioId)

    updateAIChannelDialogId = Date.now().toString()
    updateAIChannelMessageId = Date.now().toString();
    let context = createEventContext();
    let updateEvent = createSceneEvent(updateAIChannelDialogId, updateAIChannelMessageId, {
        agentId: "3",
        functionAgentId: "10007",
        scene: "AiRadio",
        radioId: radioId
      });
    let contextUpdateEvent = JSON.stringify({ event: updateEvent, context });
    NativeModules.Agent.sendTextMessage(contextUpdateEvent)
    NativeModules.Log.d("airadio_create", "websocket event 已发送： updateAIChannelDialogId = " + updateAIChannelDialogId + ", updateAIChannelMessageId = " + updateAIChannelMessageId)
    
  }

  const sendTypeEvent = () => {
    NativeModules.Log.d("airadio_create", "aiChannelState: " + aiChannelState)
    if (aiChannelState === FRAMEWORK_STATUS.AICHANNEL_CREATING) {
      createAiChannelEvent()
    }
    if (aiChannelState === FRAMEWORK_STATUS.AICHANNEL_UPDATING) {
      updateAiChannelEvent(createRadioID)
    }
    if (aiChannelState === FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING) {
      getPlayInfoEvent(playInfoID, playInfoRadioID, playInfoEpisodeID)
    }
  }

  // const handleWebSocketMessage = useCallback(async (message: string) => {
  //   try {
  //     const data = JSON.parse(message);
  //     if (data.type === 'ai_channel_update') {
  //       const aiChannel = await fetchAIChannels(GET_AICHANNEL_PAGE_SOURCE.CREATE_AI_CHANNEL, RADIO_TYPE.SUBSCRIBE);
  //       // ... rest of the code ...
  //     }
  //   } catch (error) {
  //     console.error('Error handling WebSocket message:', error);
  //   }
  // }, [fetchAIChannels]);

  useEffect(() => {

    NativeModules.Agent.initConnectionSDK().then((res: any) => {
      NativeModules.Log.d("airadio_create", 'initConnectionSDK success: ' + res)
    }).catch((err: any) => {
      NativeModules.Log.d("airadio_create", 'initConnectionSDK error: ' + err);
    });

    const connectStateListener = DeviceEventEmitter.addListener(
      WEBSOCKET_STATE.CONNECT_STATE,
      (result: boolean) => {
        NativeModules.Log.d("airadio_create", "ai agent connect state: " + result)
        if (result && aiChannelWorking) {
          const { loadAIChannelFrameWorkInfo } = useAIChannelInfoQuery()
            loadAIChannelFrameWorkInfo(currentAIChannelItem.radio_id, RADIO_TYPE.SUBSCRIBE, GET_AICHANNEL_PAGE_SOURCE.WEBSOCKET_CONNECT)
        }
        if (result) {
          sendTypeEvent()
        }
      }
    );

    const connectErrorListener = DeviceEventEmitter.addListener(
      WEBSOCKET_STATE.CONNECT_ERROR,
      (errCode: number) => {
        NativeModules.Log.d("airadio_create", 'ai agent connect error' + errCode)
      }
    );

    const textMessageListener = DeviceEventEmitter.addListener(
      WEBSOCKET_STATE.TEXT_MESSAGE,
      async (message: string) => {

        NativeModules.Log.d("airadio_create", "directive 返回: " + message)

        const directive: {namespace: string, name: string, dialogId: String, messageId: string} = JSON.parse(message);
        if (directive.dialogId === createAIChannelDialogId ||
             directive.dialogId === getPlayInfoDialogId || 
             directive.dialogId === updateAIChannelDialogId) 
        {
            if (directive.name == 'WrittenAnswer') {
                const writtenAnswerDirective: WrittenAnswerDirective = JSON.parse(message);

                if (currentAIChannelItem.radio_id === null || currentAIChannelItem.episode_id === null) {
                    const channelInfo = {
                        ...currentAIChannelItem,
                        episode_id: writtenAnswerDirective.payload.episodeId,
                        radio_id: writtenAnswerDirective.payload.radioId,
                    };
                    setCurrentAIChannelItem(channelInfo);
                }

                if (writtenAnswerDirective.payload.business == 'tittle') {
                    const channelInfo = {
                        ...currentAIChannelItem,
                        title: writtenAnswerDirective.payload.text
                    };
                    setCurrentAIChannelItem(channelInfo);
                }

                if (writtenAnswerDirective.payload.finish) {
                    const channelInfo = {
                        ...currentAIChannelItem,
                        type: "subscribe",
                        subscribe: true,

                    };
                    setCurrentAIChannelItem(channelInfo);
                    if (aiChannelState == FRAMEWORK_STATUS.AICHANNEL_CREATING) {
                      const { fetchAIChannels } = useAIChannelInfoQuery();
                        const aiChannel = await fetchAIChannels(GET_AICHANNEL_PAGE_SOURCE.CREATE_AI_CHANNEL, RADIO_TYPE.SUBSCRIBE)
                        if (aiChannel) {    
                            console.log('aiChannel', aiChannel);
                            aiChannelState = FRAMEWORK_STATUS.AICHANNEL_CREATE_COMPLETE
                        }
                    }
                    if (aiChannelState == FRAMEWORK_STATUS.AICHANNEL_UPDATING) {
                        aiChannelState = FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE
                    }
                }

            }

            if (directive.name === "PlayUrl") {
                const playUrlDirective: PlayUrlDirective = JSON.parse(message);
            }

            if (directive.name === 'Image') {
                const imageDirective: ImageDirective = JSON.parse(message);
                const channelInfo = {
                    ...currentAIChannelItem,
                    cover: imageDirective.payload.img
                };
                setCurrentAIChannelItem(channelInfo);
            }

            if (directive.name == 'Noop') {
                aiChannelWorking = false
                createAIChannelDialogId = null;
                createAIChannelMessageId = null;
                getPlayInfoDialogId = null;
                getPlayInfoMessageId = null;
                updateAIChannelDialogId = null;
                updateAIChannelMessageId = null;
                aiChannelState = FRAMEWORK_STATUS.AICHANNEL_IDEL
            }
        }

        if (!aiChannelWorking && !agentWorking) {   
            disconnect();
        }
      }
    );

    const binaryMessageListener = DeviceEventEmitter.addListener(
      WEBSOCKET_STATE.BINARY_MESSAGE,
      (message: string) => {
        NativeModules.Log.d("airadio_create", 'ai agent receive binary message: ' + message)
      }
    );

    return () => {
      connectStateListener.remove();
      connectErrorListener.remove();
      textMessageListener.remove();
      binaryMessageListener.remove();
    };
  }, []);

  // const handleLoadMore = useCallback(async (type: string) => {
  //   if (type === RADIO_TYPE.SUBSCRIBE) {
  //     const newChannels = await loadMoreAIChannels(RADIO_TYPE.SUBSCRIBE, myListPageNo + 1);
  //     if (newChannels) {
  //       setMyListPageNo((prev: number) => prev + 1);
  //       setMyList((prev: AIChannelItem[]) => [...prev, ...newChannels]);
  //     }
  //   } else if (type === RADIO_TYPE.OFFICIAL) {
  //     const newChannels = await loadMoreAIChannels(RADIO_TYPE.OFFICIAL, recommendListPageNo + 1);
  //     if (newChannels) {
  //       setRecommendListPageNo((prev: number) => prev + 1);
  //       setRecommendList((prev: AIChannelItem[]) => [...prev, ...newChannels]);
  //     }
  //   }
  // }, [loadMoreAIChannels, myListPageNo, recommendListPageNo]);

  // const handleWebSocketConnect = useCallback(() => {
  //   if (currentAIChannelItem?.radio_id) {
  //     loadAIChannelFrameWorkInfo(
  //       currentAIChannelItem.radio_id,
  //       RADIO_TYPE.SUBSCRIBE,
  //       GET_AICHANNEL_PAGE_SOURCE.WEBSOCKET_CONNECT
  //     );
  //   }
  // }, [currentAIChannelItem, loadAIChannelFrameWorkInfo]);

  return (
    <WebSocketContext.Provider value={{ 
      connect,
      disconnect,
      sendEvent,
      createAiChannelEvent: createAiChannel,
      getPlayInfoEvent: getPlayInfo,
      updateAiChannelEvent: updateAiChannel
    }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = (): WebSocketContextType => {
  const context = useContext(WebSocketContext);
  if (context === undefined) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};
