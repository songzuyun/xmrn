import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { DeviceEventEmitter, NativeModules } from 'react-native';
import useAIChannel, { AIChannelItem } from '../models/AIChannel';
import { createSceneEvent, createEventContext, createPlayEvent } from '../utils/AgentUtil';
import { ImageDirective, PlayUrlDirective, WrittenAnswerDirective } from '../types/directive';
import getAIRaidoEpisode from '../services/getAIRaidoEpisode';

export const WEBSOCKET_STATE = {
    CONNECT_STATE: 'receiveConnectState',
    CONNECT_ERROR: 'receiveConnectError',
    TEXT_MESSAGE: 'receiveTextMessage',
    BINARY_MESSAGE: 'receiveBinaryMessage',
  } as const;

export const GET_AICHANNEL_PAGE_SOURCE = {
  MAIN_BANNER: 'main_banner',
  CREATE_AI_CHANNEL: 'create_ai_channel',
  AI_CHANNEL_LIST: 'ai_channel_list',
  AI_CHANNEL_CHANGE: 'ai_channel_change', 
  WEBSOCKET_CONNECT: 'websocket_connect',
} as const;

export const RADIO_TYPE = {
  SUBSCRIBE: 'subscribe',
  OFFICIAL: 'official',
} as const;

interface Part {
  part_id: string
  title: string | null
  play_duration: string | null
  text: string
  play_url: string | null
  track_id: string | null
}

interface EpisodeResponse {
  type: string
  title: string
  tag: string
  cover: string
  radio_id: number
  subscribe: string
  status: number
  episode_id: string
  generate_date: number
  start: Part
  part_list: Part[]
  end: Part
}

interface WebSocketContextType {
  connect: () => void;
  disconnect: () => void;
  sendEvent: (event: string) => void;
  createAiChannel: (event: string) => void;
  getPlayInfo: (id: string, radioId: string, episodeId: string) => void;
  updateAiChannel: (event: string) => void;
  loadAIChannelFrameWorkInfo: (radio_id: string, radio_type: string, page_source: string) => Promise<number>;
  loadEpisodeListInfo: (radio_id: string) => Promise<number>;
  aiChannelState: number;
  currentAIChannelItem: AIChannelItem;
  setCurrentAIChannelItem: (item: AIChannelItem) => void;
  handleLoadMore: (type: string) => void;
}

let retryCount = 0;
const maxRetries = 5;
const pollingInterval = 5000; // 5 seconds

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

  const [aiChannelState, setAiChannelState] = useState<number>(FRAMEWORK_STATUS.AICHANNEL_IDEL)
  let aiChannelStaticState: number = FRAMEWORK_STATUS.AICHANNEL_IDEL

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
    aiChannelStaticState = FRAMEWORK_STATUS.AICHANNEL_CREATING
    setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_CREATING)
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
    aiChannelStaticState = FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING
    setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING)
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
    aiChannelStaticState = FRAMEWORK_STATUS.AICHANNEL_UPDATING
    setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_UPDATING)
    createRadioID = radioId
    connect();
  }, []);

  const updateAiChannelEvent = (radioId: string) => {
    aiChannelWorking = true
    aiChannelStaticState = FRAMEWORK_STATUS.AICHANNEL_UPDATING
    setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_UPDATING)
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
    NativeModules.Log.d("airadio_create", "aiChannelState: " + aiChannelStaticState)
    if (aiChannelStaticState === FRAMEWORK_STATUS.AICHANNEL_CREATING) {
      createAiChannelEvent()
    }
    if (aiChannelStaticState === FRAMEWORK_STATUS.AICHANNEL_UPDATING) {
      updateAiChannelEvent(createRadioID)
    }
    if (aiChannelStaticState === FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING) {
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
        // if (result && aiChannelWorking) {
        //     loadAIChannelFrameWorkInfo(currentAIChannelItem.radio_id, RADIO_TYPE.SUBSCRIBE, GET_AICHANNEL_PAGE_SOURCE.WEBSOCKET_CONNECT)
        // }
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
        try {
          const response = JSON.parse(message);
          const directive = response.directive;
          
          if (directive.dialogId === createAIChannelDialogId ||
               directive.dialogId === getPlayInfoDialogId || 
               directive.dialogId === updateAIChannelDialogId) 
          {
              NativeModules.Log.d("airadio_create", "text message: " + message)

              if (directive.name == 'WrittenAnswer') {
                  // 使用类型断言，但确保类型安全
                  const writtenAnswerDirective = directive as WrittenAnswerDirective;
                  NativeModules.Log.d("airadio_create", "directive 返回: " + JSON.stringify(writtenAnswerDirective))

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

                  if (writtenAnswerDirective.payload.final) {
                      NativeModules.Log.d("airadio_create", "框架获取结束。。。。。。 writtenAnswerDirective.payload.final： " + writtenAnswerDirective.payload.final)  
                      const channelInfo = {
                          ...currentAIChannelItem,
                          type: "subscribe",
                          subscribe: true,
                      };
                      setCurrentAIChannelItem(channelInfo);
                      if (aiChannelStaticState == FRAMEWORK_STATUS.AICHANNEL_CREATING) {
                          const aiChannel = await fetchAIChannels(GET_AICHANNEL_PAGE_SOURCE.CREATE_AI_CHANNEL, RADIO_TYPE.SUBSCRIBE)
                          if (aiChannel) {    
                              console.log('aiChannel', aiChannel);
                              aiChannelStaticState = FRAMEWORK_STATUS.AICHANNEL_CREATE_COMPLETE
                              setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_CREATE_COMPLETE)
                              NativeModules.Log.d("airadio_create", "设置状态为 AICHANNEL_CREATE_COMPLETE")
                          }
                      }
                      if (aiChannelStaticState == FRAMEWORK_STATUS.AICHANNEL_UPDATING) {
                          const aiChannel = await fetchAIChannels(GET_AICHANNEL_PAGE_SOURCE.CREATE_AI_CHANNEL, RADIO_TYPE.SUBSCRIBE)
                          if (aiChannel) {
                              NativeModules.Log.d("airadio_create", "更新已经完成。。。。。")  
                              aiChannelStaticState = FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE
                              setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE)
                              NativeModules.Log.d("airadio_create", "设置状态为 AICHANNEL_UPDAT_COMPLETE")
                          }
                      }
                  }
              }

              if (directive.name === "PlayUrl") {
                  const playUrlDirective = directive as PlayUrlDirective;
                  // 处理 PlayUrl 指令
              }

              if (directive.name === 'Image') {
                  const imageDirective = directive as ImageDirective;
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
                  aiChannelStaticState = FRAMEWORK_STATUS.AICHANNEL_IDEL
                  setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_IDEL)
                  NativeModules.Log.d("airadio_create", "设置状态为 AICHANNEL_IDEL")
              }
          }

          if (!aiChannelWorking && !agentWorking) {   
              disconnect();
          }
        } catch (error) {
          NativeModules.Log.d("airadio_create", "解析消息失败: " + error);
          console.error('Failed to parse message:', error);
        }
      }
    );

    const binaryMessageListener = DeviceEventEmitter.addListener(
      WEBSOCKET_STATE.BINARY_MESSAGE,
      (message: string) => {
        // NativeModules.Log.d("airadio_create", 'ai agent receive binary message: ' + message)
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


  const _getEpisodeInfo = useCallback(async (radio_id: string): Promise<EpisodeResponse> => {
    try {
      const response = await getAIRaidoEpisode(radio_id);
      return JSON.parse(response) as EpisodeResponse;
    } catch (error) {
      console.error('Failed to get AI radio episode:', error);
      throw error;
    }
  }, []);

  const loadEpisodeListInfo = useCallback(async (radio_id: string): Promise<number> => {
    setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_IDEL)
    const episodeInfo = await _getEpisodeInfo(radio_id);
    NativeModules.Log.d("airadio_create", "episodeInfo status : " + episodeInfo.status);
    if (episodeInfo.status === 3) {
      NativeModules.Log.d("airadio_create", "调用websocket event: " + radio_id);
      updateAiChannel(radio_id);
      setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_UPDATING)
      return FRAMEWORK_STATUS.AICHANNEL_UPDATING;
    }
    if (episodeInfo.status === 7) {
      setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_FAIL)
      return FRAMEWORK_STATUS.AICHANNEL_FAIL;
    }
    if (episodeInfo.part_list != null) {
      NativeModules.Log.d("airadio_create", "已经塞给SDK了， episodeInfo part_list: " + episodeInfo.part_list);
      setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE)
      return FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE;
    }
    if (retryCount >= maxRetries) {
      console.log('Max polling retries reached');
      setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_FAIL)
      return FRAMEWORK_STATUS.AICHANNEL_FAIL;
    }
    retryCount++;
    try {
      await new Promise(resolve => setTimeout(resolve, pollingInterval));
      return await loadEpisodeListInfo(radio_id);
    } catch (error) {
      console.error('Error polling episode info:', error);
      setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_FAIL)
      return FRAMEWORK_STATUS.AICHANNEL_FAIL;
    }
  }, [_getEpisodeInfo, updateAiChannel]);

  const fetchAIChannels = useCallback(async (page_source: string, radio_type: string): Promise<AIChannelItem[] | null> => {
    try {
      const { fetchMyChannels, fetchRecommendChannels } = useAIChannel.getState();
      let force = false;
      if (page_source === GET_AICHANNEL_PAGE_SOURCE.CREATE_AI_CHANNEL) {
        force = true;
      }
      if (radio_type === RADIO_TYPE.SUBSCRIBE) {
        const channels = await fetchMyChannels(force, 1);
        NativeModules.Log.d("airadio_create", "返回我的电台列表：" + channels);
        return channels;
      }
      if (radio_type === RADIO_TYPE.OFFICIAL) {
        const channels = await fetchRecommendChannels(force, 1);
        NativeModules.Log.d("airadio_create", "返回推荐电台列表：" + channels);
        return channels;
      }
      return null;
    } catch (error) {
      console.error('Failed to fetch my AI channels:', error);
      return null;
    }
  }, []);

  const handleLoadMore = useCallback(async (type: string) => {
    const { fetchMyChannels, fetchRecommendChannels, myListPageNo, recommendListPageNo, myListNoMore, recommendListNoMore } = useAIChannel.getState();
    if (type === RADIO_TYPE.SUBSCRIBE) {
      NativeModules.Log.d("airadio_load_more", "handleLoadMore 我的电台列表: " + myListPageNo + ", myListNoMore: " + myListNoMore)
      if (myListNoMore) { 
        return;
      }
      await fetchMyChannels(true, myListPageNo + 1);
    } else if (type === RADIO_TYPE.OFFICIAL) {
      if (recommendListNoMore) {
        return;
      }
      await fetchRecommendChannels(true, recommendListPageNo + 1);
    }
  }, []);

  const loadAIChannelFrameWorkInfo = useCallback(async (radio_id: string, radio_type: string, page_source: string): Promise<number> => {
    retryCount = 0;
    const [AIChannelList, frameStatus] = await Promise.all([
      fetchAIChannels(page_source, radio_type),
      null,
      // loadEpisodeListInfo(radio_id)
    ]);
    if (AIChannelList === null) {
      setAiChannelState(FRAMEWORK_STATUS.AICHANNEL_FAIL)
      return FRAMEWORK_STATUS.AICHANNEL_FAIL;
    }
    return 1;
  }, [fetchAIChannels, loadEpisodeListInfo]);

  return (
    <WebSocketContext.Provider value={{ 
      connect,
      disconnect,
      sendEvent,
      createAiChannel,
      getPlayInfo,
      updateAiChannel,
      loadAIChannelFrameWorkInfo,
      loadEpisodeListInfo,
      aiChannelState,
      currentAIChannelItem,
      setCurrentAIChannelItem,
      handleLoadMore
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
