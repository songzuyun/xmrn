import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { DeviceEventEmitter, NativeEventEmitter, NativeModules, ToastAndroid } from 'react-native';
import useAIChannel, { AIChannelItem } from '../models/AIChannel';
import { createSceneEvent, createEventContext, createPlayEvent } from '../utils/AgentUtil';
import { ErrorDirective, ImageDirective, PlayUrlDirective, WrittenAnswerDirective } from '../types/directive';
import getAIRaidoEpisode from '../services/getAIRaidoEpisode';
import aiChannelEventReport from '../aiChannelEventReport';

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

export const PLAYER_SOURCE = {
  CREATE_RADIO: 'create_radio',
  AI_CHANNEL_LIST: 'ai_channel_list',
  RECOMMAND_BANNER: 'recommand_banner',
  PLAYING: 'playing',
} as const;

export const RADIO_TYPE = {
  SUBSCRIBE: 'subscribe',
  OFFICIAL: 'official',
} as const;

export const FRAMEWORK_STATUS = {
  AICHANNEL_IDEL: 1,
  AICHANNEL_UPDATING: 2,
  AICHANNEL_CREATING: 3,
  AICHANNEL_UPDAT_COMPLETE: 4,
  AICHANNEL_CREATE_COMPLETE: 5,
  AICHANNEL_GET_PLAY_INFOING: 6,
  AICHANNEL_GET_PLAY_INFO_COMPLETE: 7,
  AICHANNEL_FAIL: 8,
} as const;

export const AI_CHANNEL_STATUS = {
  IDLE: 0,
  LOADING: 1,
  LOADED: 2,
  ERROR: 3,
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
  createAiChannel: () => void;
  getPlayInfo: (id: string, radioId: string, episodeId: string) => void;
  updateAiChannel: (event: string) => void;
  loadAIChannelFrameWorkInfo: (radio_id: string, radio_type: string, page_source: string) => Promise<number>;
  loadEpisodeListInfo: (radio_id: string) => Promise<number>;
  handleLoadMore: (type: string) => void;
  updateAIChannelStatus: (status: typeof AI_CHANNEL_STATUS[keyof typeof AI_CHANNEL_STATUS]) => void;
  updateCurrentRadioType: (radioType: string) => void;
  updateCurrentRadioID: (radioID: string) => void;
}

let retryCount = 0;
const maxRetries = 5;
const pollingInterval = 5000; // 5 seconds

type State = {
  aiChannelInfoStatus: number;
  isConnected: boolean;
  createRadioID: string;
  currentRadioType: string;
  currentRadioID: string;
}

const WebSocketContext = createContext<WebSocketContextType>({} as WebSocketContextType);

const AiChannelInfoStatusContext = createContext<State["aiChannelInfoStatus"]>({} as State["aiChannelInfoStatus"]);
const ConnectedContext = createContext<State["isConnected"]>({} as State["isConnected"]);
const CreateRadioIDContext = createContext<State["createRadioID"]>({} as State["createRadioID"]);
const CurrentRadioTypeContext = createContext<State["currentRadioType"]>({} as State["currentRadioType"]);
const CurrentRadioIDContext = createContext<State["currentRadioID"]>({} as State["currentRadioID"]);

let aiChannelState: typeof FRAMEWORK_STATUS[keyof typeof FRAMEWORK_STATUS] = FRAMEWORK_STATUS.AICHANNEL_IDEL;

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  let currentRadioID: string = ""
  let isConnectedStatic = false;

  const [state, setState] = useState<State>({
    aiChannelInfoStatus: AI_CHANNEL_STATUS.IDLE,
    isConnected: false,
    createRadioID: "",
    currentRadioType: "",
    currentRadioID: ""
  })

  /**
   * Updates the AI channel status with the provided status
   * @param status - The new status to set for the AI channel
   */
  const updateAIChannelStatus = useCallback((status: typeof AI_CHANNEL_STATUS[keyof typeof AI_CHANNEL_STATUS]): void => {
    console.log('airadio_create', "Updating AIChannelStatus to:", status);
    setState(prevState => {
      const newState = { ...prevState, aiChannelInfoStatus: status };
      return newState;
    })
    if (status === AI_CHANNEL_STATUS.LOADED || status === AI_CHANNEL_STATUS.ERROR) {
      setTimeout(() => {
        console.log('airadio_create', "Resetting AIChannelStatus to IDLE");
        setState(prevState => {
          const newState = { ...prevState, aiChannelInfoStatus: AI_CHANNEL_STATUS.IDLE };
          return newState;
        })
      }, 500);
    }
  }, []);

  let agentWorking: boolean = false
  let aiChannelWorking: boolean = false

  let updateRadioID: string = ""

  let playInfoID: string = ""
  let playInfoRadioID: string = ""
  let playInfoEpisodeID: string = ""

  let answerRadioID: string = ""
  let answerEpisodeID: string = ""

  let createAIChannelDialogId: string | null = null
  let createAIChannelMessageId: string | null = null

  let getPlayInfoDialogId: string | null = null
  let getPlayInfoMessageId: string | null = null

  let updateAIChannelDialogId: string | null = null
  let updateAIChannelMessageId: string | null = null

  let aiTitle: string | null = null

  const connect = useCallback(() => {
    NativeModules.Log.d("airadio_create", '当前连接状态: ' + isConnectedStatic)
    if (!isConnectedStatic) {
      NativeModules.Log.d("airadio_create", '发起websocket连接')
      NativeModules.Agent.connect();
    } else {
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
    aiChannelState = FRAMEWORK_STATUS.AICHANNEL_CREATING;
    connect();
  }, [connect]);

  const createAiChannelEvent = () => {    
    
    aiChannelWorking = true;
    createAIChannelDialogId = Date.now().toString()
    createAIChannelMessageId = Date.now().toString();

    let sceneEvent = createSceneEvent(createAIChannelDialogId, createAIChannelMessageId, {
      agentId: "3",
      functionAgentId: "10010",
      scene: "IOVCreateAIRadio"
    });
    let context = createEventContext();
    let contextSceneEvent = JSON.stringify({ event: sceneEvent, context });
    console.log('sendAgentScentEvent', contextSceneEvent);
    NativeModules.Log.d("airadio_create", "sendAgentScentEvent: " + contextSceneEvent)
    NativeModules.Agent.setCurrentDialogID(createAIChannelDialogId)
    NativeModules.Agent.sendTextMessage(contextSceneEvent)
  };

  const getPlayInfo = useCallback((id: string, radioId: string, episodeId: string) => {
    aiChannelState = FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING;
    playInfoID = id;
    playInfoRadioID = radioId;
    playInfoEpisodeID = episodeId;
    connect();
  }, [connect]);

  const getPlayInfoEvent = (id: string, radioId: string, episodeId: string) => {
    aiChannelWorking = true;
    getPlayInfoDialogId = Date.now().toString()
    getPlayInfoMessageId = Date.now().toString();
    let context = createEventContext();
    let playEvent = createPlayEvent(getPlayInfoDialogId, getPlayInfoMessageId, id, radioId, episodeId);
    let contextPlayEvent = JSON.stringify({ event: playEvent, context });
    NativeModules.Log.d("airadio_create", "sendAgentScentEvent: " + contextPlayEvent)
    NativeModules.Agent.setCurrentDialogID(getPlayInfoDialogId)
    NativeModules.Agent.sendTextMessage(contextPlayEvent)
  }

  const updateAiChannel = useCallback((radioId: string) => {
    aiChannelState = FRAMEWORK_STATUS.AICHANNEL_UPDATING;
    updateRadioID = radioId;
    connect();
  }, [connect]);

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
    NativeModules.Agent.startInteractive()
    NativeModules.Agent.setCurrentDialogID(updateAIChannelDialogId)
    NativeModules.Agent.sendTextMessage(contextUpdateEvent)
    NativeModules.Log.d("airadio_create", "websocket event 已发送： " + contextUpdateEvent)
  }

  const sendTypeEvent = useCallback(() => {
    if (aiChannelState == FRAMEWORK_STATUS.AICHANNEL_CREATING 
      || aiChannelState == FRAMEWORK_STATUS.AICHANNEL_UPDATING 
      || aiChannelState == FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING) 
    {
        NativeModules.Log.d("airadio_create", "aiChannelState: " + aiChannelState);
        if (aiChannelState === FRAMEWORK_STATUS.AICHANNEL_CREATING) {
          createAiChannelEvent();
        }
        if (aiChannelState === FRAMEWORK_STATUS.AICHANNEL_UPDATING) {
          updateAiChannelEvent(updateRadioID);
        }
        if (aiChannelState === FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING) {
          getPlayInfoEvent(playInfoID, playInfoRadioID, playInfoEpisodeID);
        }
    }
  }, [updateRadioID, playInfoID, playInfoRadioID, playInfoEpisodeID]);


  useEffect(() => {
    NativeModules.Agent.initConnectionSDK().then((res: any) => {
      NativeModules.Log.d("airadio_create", 'initConnectionSDK success: ' + res)
    }).catch((err: any) => {
      NativeModules.Log.d("airadio_create", 'initConnectionSDK error: ' + err);
    });
  }, []);

  let loadAIRadioPartSubscription: any = null

  useEffect(() => {

    console.log("airadio_create", "多次注册监听。。。。。。 发生重绘")
    NativeModules.LoadTime.trace("airadio_create 多次注册监听。。。。。。 发生重绘")

    DeviceEventEmitter.removeAllListeners('onPlayLoadAIRadioPart')

    loadAIRadioPartSubscription = DeviceEventEmitter.addListener('onPlayLoadAIRadioPart', (event: { ai_radio_id: string; ai_episode_id: string, ai_part_id: string }) => {
      NativeModules.LoadTime.trace("airadio_create onPlayLoadAIRadioPart: " + event.ai_radio_id + ", " + event.ai_episode_id + ", " + event.ai_part_id)
      // NativeModules.Log.d("airadio_create", "onPlayLoadAIRadioPart: " + event.ai_radio_id + ", " + event.ai_episode_id + ", " + event.ai_part_id)

      getPlayInfo(event.ai_part_id, event.ai_radio_id, event.ai_episode_id)

    })

    const connectStateListener = DeviceEventEmitter.addListener(
      WEBSOCKET_STATE.CONNECT_STATE,
      (result: boolean) => {
        // setIsConnected(result);
        setState(prevState => ({ ...prevState, isConnected: result }))
        isConnectedStatic = result
        NativeModules.Log.d("airadio_create", "ai agent connect state: " + result)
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

    let isSendPaly = false

    const textMessageListener = DeviceEventEmitter.addListener(
      WEBSOCKET_STATE.TEXT_MESSAGE,
      async (message: string) => {

        // NativeModules.Log.d("airadio_create", "WebSocketProvider 正在正在接收消息。。。。")

        

        try {
          const response = JSON.parse(message);
          const directive = response.directive;
          
          // if (directive.dialogId === createAIChannelDialogId ||
          //      directive.dialogId === getPlayInfoDialogId || 
          //      directive.dialogId === updateAIChannelDialogId) 
          // {
              NativeModules.Log.d("airadio_create", "text message: " + message)

              if (directive.name == 'WrittenAnswer') {

                const writtenAnswerDirective = directive as WrittenAnswerDirective;



                  if (writtenAnswerDirective.payload.business == "title") {
                      aiTitle = writtenAnswerDirective.payload.text
                  }

                  if (writtenAnswerDirective.payload.business == "part") {


                    if (!isSendPaly && writtenAnswerDirective.payload.radioId != null && writtenAnswerDirective.payload.episodeId != null) {
                      isSendPaly = true
                      NativeModules.Log.d("airadio_create", "发送给 sdk , radioid: " + writtenAnswerDirective.payload.radioId + ", episodeid: " + writtenAnswerDirective.payload.episodeId)
                      
                      let promise = null;
                      if (NativeModules.Agent && typeof NativeModules.Agent.enqueuePlayAiRadio2 == 'function') {
                        let sceneName = ""
                        if (aiChannelState === FRAMEWORK_STATUS.AICHANNEL_CREATING) {
                          sceneName = "IOVCreateAIRadio"
                        } else if (aiChannelState === FRAMEWORK_STATUS.AICHANNEL_UPDATING) {
                          sceneName = "AiRadio"
                        }
                        promise = NativeModules.Agent.enqueuePlayAiRadio2(
                          writtenAnswerDirective.payload.radioId, 
                          writtenAnswerDirective.payload.episodeId,
                          "xiaoya",
                          null,
                          sceneName
                        )
                      } else {
                          promise = NativeModules.Agent.enqueuePlayAiRadio(
                            writtenAnswerDirective.payload.radioId, 
                            writtenAnswerDirective.payload.episodeId
                          )
                      }
                      
                      answerRadioID = writtenAnswerDirective.payload.radioId
                      answerEpisodeID = writtenAnswerDirective.payload.episodeId
                      promise.then((res: any) => {
                        console.log("airadio_create", "sdk 播放成功: " + res)
                      }).catch((err: any) => {
                        console.log("airadio_create", "sdk 播放失败: " + err)
                      })
                      
                    }


                    console.log("airadio_create", "sdk 添加part: " + writtenAnswerDirective.payload.radioId + ", " + writtenAnswerDirective.payload.episodeId + ", " + writtenAnswerDirective.payload.id + ", " + writtenAnswerDirective.payload.text)
                    let contentType = null
                    if (directive.payload.contentType != null && directive.payload.contentType != '') {
                      contentType = directive.payload.contentType;
                    }
                    let promise2 = null;
                    if (NativeModules.RNAudioPlayer && typeof NativeModules.RNAudioPlayer.addAiRadioPart2 == 'function') {
                      promise2 = NativeModules.RNAudioPlayer.addAiRadioPart2(
                        writtenAnswerDirective.payload.radioId,
                        writtenAnswerDirective.payload.episodeId,
                        writtenAnswerDirective.payload.id,
                        writtenAnswerDirective.payload.text,
                        null,
                        null,
                        null,
                        writtenAnswerDirective.messageId,
                        "aiRadio",
                        aiTitle
                      )
                    }else {
                      promise2 = NativeModules.RNAudioPlayer.addAiRadioPart(
                        writtenAnswerDirective.payload.radioId,
                        writtenAnswerDirective.payload.episodeId,
                        writtenAnswerDirective.payload.id,
                        writtenAnswerDirective.payload.text,
                        null,
                        null,
                        null
                      )
                    }
                    promise2.then((res: any) => {
                      console.log("airadio_createsdk 添加part成功: " + res)
                    }).catch((err: any) => {
                      console.log("airadio_create sdk 添加part失败: " + err)
                    })
                  }

                  if (writtenAnswerDirective.payload.final) {
                      isSendPaly = false
                      aiTitle = null
                      NativeModules.Log.d("airadio_create", "框架获取结束。。。。。。 writtenAnswerDirective.payload.final： " + writtenAnswerDirective.payload.final)  
                      if (aiChannelState === FRAMEWORK_STATUS.AICHANNEL_CREATING) {
                          currentRadioID = writtenAnswerDirective.payload.radioId
                          console.log('airadio_create', "Setting createRadioID:", currentRadioID)
                          setState(prevState => ({ ...prevState, createRadioID: currentRadioID }))
                          NativeModules.Log.d("airadio_create", "框架获取结束。。。。。。 createRadioID = " + currentRadioID)
                          const aiChannel = await fetchAIChannels(GET_AICHANNEL_PAGE_SOURCE.CREATE_AI_CHANNEL, RADIO_TYPE.SUBSCRIBE)
                          if (aiChannel) {    
                              updateAIChannelStatus(AI_CHANNEL_STATUS.LOADED);
                              console.log('airadio_create', "框架请求完成，重新获取我的电台列表：");
                              aiChannel.forEach((item, index) => {
                                  if (item.radio_id == currentRadioID) {
                                    console.log('airadio_create', `当前创建的 radio ${index} 详细信息:
                                        radio_id: ${item.radio_id}
                                        title: ${item.title}
                                        tag: ${item.tag}
                                        cover: ${item.cover}
                                        type: ${item.type}
                                      subscribe: ${item.subscribe}
                                      creator_uid: ${item.creator_uid}
                                      episode_id: ${item.episode_id}
                                  `);
                                  }
                              });
                              aiChannelEventReport.channelCreateSuccess({ channelId: currentRadioID, channelName: aiChannel[0].title, currPage: "AIChannelListPage", xmRequestId: "" })
                              aiChannelState = FRAMEWORK_STATUS.AICHANNEL_CREATE_COMPLETE
                              NativeModules.Log.d("airadio_create", "设置状态为 AICHANNEL_CREATE_COMPLETE")
                          }
                      }
                      if (aiChannelState === FRAMEWORK_STATUS.AICHANNEL_UPDATING) {
                          currentRadioID = writtenAnswerDirective.payload.radioId
                          setState(prevState => ({ ...prevState, createRadioID: currentRadioID }))
                          NativeModules.Log.d("airadio_create", "框架获取结束。。。。。。 createRadioID = " + currentRadioID)
                          updateAIChannelStatus(AI_CHANNEL_STATUS.LOADED);
                          aiChannelState = FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE
                      }
                  }
              }

              // if (directive.name == "PlayUrl") {
              //     const playUrlDirective = directive as PlayUrlDirective;
              //     // 处理 PlayUrl 指令
              //     const promise3 = NativeModules.RNAudioPlayer.setAiRadioPartTrack(
              //       answerRadioID,
              //       answerEpisodeID,
              //       playUrlDirective.payload.id,
              //       playUrlDirective.payload.track_id.toString()
              //     )
              //     console.log("airadio_create_playurl sdk 塞入playurl" + answerRadioID + ", " + answerEpisodeID + ", " + playUrlDirective.payload.track_id + ", " + playUrlDirective.payload.id)
              //     promise3.then((res: any) => {
              //       console.log("airadio_create_playurl sdk 塞入playurl 成功: " + res)
              //     }).catch((err: any) => {
              //       console.log("airadio_create_playurl sdk 塞入playurl 失败: " + err)
              //     })

                  
              // }

              if (directive.name == 'Error') {
                  ToastAndroid.show("电台获取失败", ToastAndroid.SHORT)
                  updateAIChannelStatus(AI_CHANNEL_STATUS.ERROR)
              }

              if (directive.name == 'Intent') {

                NativeModules.Log.d("airadio_create", "intent message: " + message)

              }

             
              // if (aiChannelState == FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE 
              //   || aiChannelState == FRAMEWORK_STATUS.AICHANNEL_CREATE_COMPLETE 
              //   || aiChannelState == FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING) {

              //     if (directive.name == 'Noop') {
              //         aiChannelWorking = false
              //         createAIChannelDialogId = null;
              //         createAIChannelMessageId = null;
              //         getPlayInfoDialogId = null;
              //         getPlayInfoMessageId = null;
              //         updateAIChannelDialogId = null;
              //         updateAIChannelMessageId = null;
              //         aiChannelState = FRAMEWORK_STATUS.AICHANNEL_IDEL
              //         NativeModules.Log.d("airadio_create", "设置状态为 AICHANNEL_IDEL")
              //     }

              //   }
          // }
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
      loadAIRadioPartSubscription.remove();
      connectStateListener.remove();
      connectErrorListener.remove();
      textMessageListener.remove();
      binaryMessageListener.remove();
    };
  }, [state.isConnected]);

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
    aiChannelState = FRAMEWORK_STATUS.AICHANNEL_IDEL;
    updateAIChannelStatus(AI_CHANNEL_STATUS.LOADING);
    const episodeInfo = await _getEpisodeInfo(radio_id);
    NativeModules.Log.d("airadio_create", "episodeInfo status : " + episodeInfo.status);
    if (episodeInfo.status == 3) {
      NativeModules.Log.d("airadio_create", "调用websocket event: " + radio_id);
      updateAiChannel(radio_id);
      return FRAMEWORK_STATUS.AICHANNEL_UPDATING;
    }
    if (episodeInfo.status == 7) {
      ToastAndroid.show("电台获取失败", ToastAndroid.SHORT)
      aiChannelState = FRAMEWORK_STATUS.AICHANNEL_FAIL;
      updateAIChannelStatus(AI_CHANNEL_STATUS.ERROR);
      return FRAMEWORK_STATUS.AICHANNEL_FAIL;
    }
    if (episodeInfo.part_list != null) {
      NativeModules.Log.d("airadio_create", "已经塞给SDK了， episodeInfo part_list: " + episodeInfo.part_list);
      // Add each part to the AI radio

      let promise = null;
      if (NativeModules.RNAudioPlayer && typeof NativeModules.RNAudioPlayer.playWithAiRadio2 == 'function') {
          promise = NativeModules.RNAudioPlayer.playWithAiRadio2(
            episodeInfo.radio_id + "",
            episodeInfo.episode_id + "",
            "",
            "xiaoya",
            episodeInfo.title + "",
            "AiRadio"
          )
      }else {
          promise = NativeModules.RNAudioPlayer.playWithAiRadio(
            episodeInfo.radio_id + "",
            episodeInfo.episode_id + "",
            null
          )
      }

      NativeModules.Log.d("airadio_create", "episodeInfo List完整数据： " + JSON.stringify(episodeInfo))

      promise.then((res: any) => {
        console.log("airadio_create sdk 播放成功: " + res)
      }).catch((err: any) => {
        console.log("airadio_create sdk 播放失败: " + err)
      })

      for (const part of episodeInfo.part_list) {
        try {
          let promise = null;
          if (NativeModules.RNAudioPlayer && typeof NativeModules.RNAudioPlayer.addAiRadioPart2 == 'function') {
              NativeModules.Log.d("addAiRadioPart2", "play_url: " + part.play_url + ", type: " + (typeof part.play_url === 'string' ? 'string' : typeof part.play_url))
              promise = NativeModules.RNAudioPlayer.addAiRadioPart2(
                episodeInfo.radio_id + "",
                episodeInfo.episode_id + "",
                part.part_id + "",
                part.title + "",
                part.play_url,
                part.text + "",
                part.track_id == null ? null : part.track_id + "",
                null,
                "aiRadio",
                episodeInfo.title + "",
              )
          }else {
              promise = NativeModules.RNAudioPlayer.addAiRadioPart(
                episodeInfo.radio_id + "",
                episodeInfo.episode_id + "",
                part.part_id + "",
                part.title + "",
                part.play_url,
                part.text + "",
                part.track_id == null ? null : part.track_id + "",
              );
          }

          promise.then((res: any) => {
            console.log("airadio_create sdk 添加part成功: ")
          }).catch((err: any) => {
            console.log("airadio_create sdk 添加part失败: ")
          })

        } catch (error) {
          console.error('Error adding AI radio part:', error);
        }

      }
      aiChannelState = FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE;
      updateAIChannelStatus(AI_CHANNEL_STATUS.LOADED);
      return FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE;
    }
    if (retryCount >= maxRetries) {
      console.log('Max polling retries reached');
      ToastAndroid.show("电台获取失败", ToastAndroid.SHORT)
      aiChannelState = FRAMEWORK_STATUS.AICHANNEL_FAIL;
      updateAIChannelStatus(AI_CHANNEL_STATUS.ERROR);
      return FRAMEWORK_STATUS.AICHANNEL_FAIL;
    }
    retryCount++;
    try {
      await new Promise(resolve => setTimeout(resolve, pollingInterval));
      return await loadEpisodeListInfo(radio_id);
    } catch (error) {
      console.error('Error polling episode info:', error);
      aiChannelState = FRAMEWORK_STATUS.AICHANNEL_FAIL;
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
    ]);
    if (AIChannelList === null) {
      aiChannelState = FRAMEWORK_STATUS.AICHANNEL_FAIL;
      return FRAMEWORK_STATUS.AICHANNEL_FAIL;
    }
    return 1;
  }, [fetchAIChannels]);

  const updateCurrentRadioType = useCallback((radioType: string) => {
    setState(prevState => ({ ...prevState, currentRadioType: radioType }));
  }, []);

  const updateCurrentRadioID = useCallback((radioID: string) => {
    setState(prevState => ({ ...prevState, currentRadioID: radioID }));
  }, []);

  return (
    <AiChannelInfoStatusContext.Provider value={state.aiChannelInfoStatus}>
      <ConnectedContext.Provider value={state.isConnected}>
        <CreateRadioIDContext.Provider value={state.createRadioID}>
          <CurrentRadioTypeContext.Provider value={state.currentRadioType}>
            <CurrentRadioIDContext.Provider value={state.currentRadioID}>
              <WebSocketContext.Provider value={{ 
                connect,
                createAiChannel,
                getPlayInfo,
                updateAiChannel,
                loadAIChannelFrameWorkInfo,
                loadEpisodeListInfo,
                handleLoadMore,
                updateAIChannelStatus,
                updateCurrentRadioType,
                updateCurrentRadioID
              }}>
                {children}
              </WebSocketContext.Provider>
            </CurrentRadioIDContext.Provider>
          </CurrentRadioTypeContext.Provider>
        </CreateRadioIDContext.Provider>
      </ConnectedContext.Provider>
    </AiChannelInfoStatusContext.Provider>
  );
};

export const useCreateRadioID = (): string => {
  const context = useContext(CreateRadioIDContext);
  if (context === undefined) {
    throw new Error('useCurrentRadioID must be used within a WebSocketProvider');
  }
  return context;
};

export const useAiChannelInfoStatus = (): number => {
  const context = useContext(AiChannelInfoStatusContext);
  if (context === undefined) {
    throw new Error('useAiChannelInfoStatus must be used within a WebSocketProvider');
  }
  return context;
};

export const useIsConnected = (): boolean => {
  const context = useContext(ConnectedContext);
  if (context === undefined) {
    throw new Error('useIsConnected must be used within a WebSocketProvider');
  }
  return context;
};

export const useCurrentRadioType = (): string => {
  const context = useContext(CurrentRadioTypeContext);
  if (context === undefined) {
    throw new Error('useCurrentRadioType must be used within a WebSocketProvider');
  }
  return context;
};

export const useCurrentRadioID = (): string => {
  const context = useContext(CurrentRadioIDContext);
  if (context === undefined) {
    throw new Error('useCurrentRadioID must be used within a WebSocketProvider');
  }
  return context;
};

export const useWebSocket = (): WebSocketContextType => {
  const context = useContext(WebSocketContext);
  if (context === undefined) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

