import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { DeviceEventEmitter, ToastAndroid } from 'react-native';
import useAIChannel, { AIChannelItem } from '../models/AIChannel';
import { createSceneEvent, createEventContext, createPlayEvent } from '../utils/AgentUtil';
import { WrittenAnswerDirective } from '../types/directive';
import getAIRaidoEpisode from '../services/getAIRaidoEpisode';
import NativeAgent from '../specs/NativeAgent';
import NativeLog from '../specs/NativeLog';
import NativeRNAudioPlayer from '../specs/NativeRNAudioPlayer';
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
  part_id: string;
  title: string | null;
  play_duration: string | null;
  text: string;
  play_url: string | null;
  track_id: string | null;
}

interface EpisodeResponse {
  type: string;
  title: string;
  tag: string;
  cover: string;
  radio_id: number;
  subscribe: string;
  status: number;
  episode_id: string;
  generate_date: number;
  start: Part;
  part_list: Part[];
  end: Part;
}

interface WebSocketContextType {
  connect: () => void;
  createAiChannel: (dialogId: string, messageId: string) => void;
  getPlayInfo: (id: string, radioId: string, episodeId: string) => void;
  updateAiChannel: (event: string) => void;
  loadEpisodeListInfo: (radio_id: string) => Promise<number>;
  handleLoadMore: (type: string) => void;
  updateAIChannelStatus: (status: typeof AI_CHANNEL_STATUS[keyof typeof AI_CHANNEL_STATUS]) => void;
  updateCurrentRadioType: (radioType: string) => void;
  updateCurrentRadioID: (radioID: string) => void;
}

const maxRetries = 5;
const pollingInterval = 5000; // 5 seconds

type State = {
  aiChannelInfoStatus: number;
  isConnected: boolean;
  createRadioID: string;
  currentRadioType: string;
  currentRadioID: string;
};

const WebSocketContext = createContext<WebSocketContextType>({} as WebSocketContextType);
const AiChannelInfoStatusContext = createContext<State['aiChannelInfoStatus']>({} as State['aiChannelInfoStatus']);
const ConnectedContext = createContext<State['isConnected']>({} as State['isConnected']);
const CreateRadioIDContext = createContext<State['createRadioID']>({} as State['createRadioID']);
const CurrentRadioTypeContext = createContext<State['currentRadioType']>({} as State['currentRadioType']);
const CurrentRadioIDContext = createContext<State['currentRadioID']>({} as State['currentRadioID']);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const aiChannelStateRef = useRef<typeof FRAMEWORK_STATUS[keyof typeof FRAMEWORK_STATUS]>(FRAMEWORK_STATUS.AICHANNEL_IDEL);
  const retryCountRef = useRef<number>(0);

  const isConnectedStaticRef = useRef<boolean>(false);
  const aiChannelWorkingRef = useRef<boolean>(false);

  const updateRadioIDRef = useRef<string>('');

  const playInfoIDRef = useRef<string>('');
  const playInfoRadioIDRef = useRef<string>('');
  const playInfoEpisodeIDRef = useRef<string>('');

  const createAIChannelDialogIdRef = useRef<string>("");
  const createAIChannelMessageIdRef = useRef<string>("");

  const getPlayInfoDialogIdRef = useRef<string | null>(null);
  const getPlayInfoMessageIdRef = useRef<string | null>(null);

  const updateAIChannelDialogIdRef = useRef<string | null>(null);
  const updateAIChannelMessageIdRef = useRef<string | null>(null);

  const aiTitleRef = useRef<string | null>(null);
  const isSendPalyRef = useRef<boolean>(false);

  const [state, setState] = useState<State>({
    aiChannelInfoStatus: AI_CHANNEL_STATUS.IDLE,
    isConnected: false,
    createRadioID: '',
    currentRadioType: '',
    currentRadioID: '',
  });

  /**
   * Updates the AI channel status with the provided status
   * @param status - The new status to set for the AI channel
   */
  const updateAIChannelStatus = (status: typeof AI_CHANNEL_STATUS[keyof typeof AI_CHANNEL_STATUS]): void => {
    NativeLog.d('websocket_service', 'Updating AIChannelStatus to: ' + status);
    setState(prevState => {
      const newState = { ...prevState, aiChannelInfoStatus: status };
      return newState;
    });
    if (status === AI_CHANNEL_STATUS.LOADED || status === AI_CHANNEL_STATUS.ERROR) {
      setTimeout(() => {
        console.log('websocket_service', 'Resetting AIChannelStatus to IDLE');
        setState(prevState => {
          const newState = { ...prevState, aiChannelInfoStatus: AI_CHANNEL_STATUS.IDLE };
          return newState;
        });
      }, 500);
    }
  };

  const connect = () => {
    NativeLog.d('websocket_service', 'The current connection status : ' + isConnectedStaticRef.current);
    if (!isConnectedStaticRef.current) {
      NativeLog.d('websocket_service', 'Establish the WebSocket connection');
      NativeAgent.connect();
    } else {
      sendTypeEvent();
    }
  };

  const sendEvent = (event: string) => {
    NativeAgent.sendEvent(event);
  };

  const disconnect = () => {
    NativeAgent.disconnect();
  };

  const createAiChannel = (dialogId: string, messageId: string) => {
    aiChannelStateRef.current = FRAMEWORK_STATUS.AICHANNEL_CREATING;
    createAIChannelDialogIdRef.current = dialogId;
    createAIChannelMessageIdRef.current = messageId;
    connect();
  };

  const createAiChannelEvent = () => {
    aiChannelWorkingRef.current = true;
    // createAIChannelDialogIdRef.current = Date.now().toString();
    // createAIChannelMessageIdRef.current = Date.now().toString();

    let sceneEvent = createSceneEvent(createAIChannelDialogIdRef.current, createAIChannelMessageIdRef.current, {
      agentId: '3',
      functionAgentId: '10010',
      scene: 'IOVCreateAIRadio',
    });
    let context = createEventContext();
    let contextSceneEvent = JSON.stringify({ event: sceneEvent, context });
    NativeLog.d('websocket_service', 'createAiChannel sendAgentScentEvent: ' + contextSceneEvent);
    NativeAgent.setCurrentDialogID(createAIChannelDialogIdRef.current);
    NativeAgent.sendTextMessage(contextSceneEvent);
  };

  const getPlayInfo = (id: string, radioId: string, episodeId: string) => {
    aiChannelStateRef.current = FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING;
    playInfoIDRef.current = id;
    playInfoRadioIDRef.current = radioId;
    playInfoEpisodeIDRef.current = episodeId;
    connect();
  };

  const getPlayInfoEvent = (id: string, radioId: string, episodeId: string) => {
    aiChannelWorkingRef.current = true;
    getPlayInfoDialogIdRef.current = Date.now().toString();
    getPlayInfoMessageIdRef.current = Date.now().toString();
    let context = createEventContext();
    let playEvent = createPlayEvent(getPlayInfoDialogIdRef.current, getPlayInfoMessageIdRef.current, id, radioId, episodeId);
    let contextPlayEvent = JSON.stringify({ event: playEvent, context });
    NativeLog.d('websocket_service', 'getPlayInfo sendAgentScentEvent: ' + contextPlayEvent);
    NativeAgent.setCurrentDialogID(getPlayInfoDialogIdRef.current);
    NativeAgent.sendTextMessage(contextPlayEvent);
  };

  const updateAiChannel = (radioId: string) => {
    aiChannelStateRef.current = FRAMEWORK_STATUS.AICHANNEL_UPDATING;
    updateRadioIDRef.current = radioId;
    connect();
  };

  const updateAiChannelEvent = (radioId: string) => {
    aiChannelWorkingRef.current = true;

    updateAIChannelDialogIdRef.current = Date.now().toString();
    updateAIChannelMessageIdRef.current = Date.now().toString();
    let context = createEventContext();
    let updateEvent = createSceneEvent(updateAIChannelDialogIdRef.current, updateAIChannelMessageIdRef.current, {
      agentId: '3',
      functionAgentId: '10007',
      scene: 'AiRadio',
      radioId: radioId,
    });
    let contextUpdateEvent = JSON.stringify({ event: updateEvent, context });
    NativeLog.d('websocket_service', 'updateAiChannel sendAgentScentEvent: ' + contextUpdateEvent);
    NativeAgent.startInteractive();
    NativeAgent.sendTextMessage(contextUpdateEvent);
  };

  const sendTypeEvent = () => {
    if (
      aiChannelStateRef.current == FRAMEWORK_STATUS.AICHANNEL_CREATING ||
      aiChannelStateRef.current == FRAMEWORK_STATUS.AICHANNEL_UPDATING ||
      aiChannelStateRef.current == FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING
    ) {
      NativeLog.d('websocket_service', 'aiChannelState: ' + aiChannelStateRef.current);
      if (aiChannelStateRef.current === FRAMEWORK_STATUS.AICHANNEL_CREATING) {
        createAiChannelEvent();
      }
      if (aiChannelStateRef.current === FRAMEWORK_STATUS.AICHANNEL_UPDATING) {
        updateAiChannelEvent(updateRadioIDRef.current);
      }
      if (aiChannelStateRef.current === FRAMEWORK_STATUS.AICHANNEL_GET_PLAY_INFOING) {
        getPlayInfoEvent(playInfoIDRef.current, playInfoRadioIDRef.current, playInfoEpisodeIDRef.current);
      }
    }
  };

  useEffect(() => {
    NativeAgent.initConnectionSDK()
      .then((res: any) => {
        NativeLog.d('websocket_service', 'initConnectionSDK success: ' + res);
      })
      .catch((err: any) => {
        NativeLog.d('websocket_service', 'initConnectionSDK error: ' + err);
      });
  }, []);

  useEffect(() => {
    NativeLog.d('websocket_service', 'enter webSocketService');

    DeviceEventEmitter.removeAllListeners('onPlayLoadAIRadioPart');

    const loadAIRadioPartSubscription = DeviceEventEmitter.addListener(
      'onPlayLoadAIRadioPart',
      (event: { ai_radio_id: string; ai_episode_id: string; ai_part_id: string }) => {
        NativeLog.d(
          'websocket_service',
          'onPlayLoadAIRadioPart, ai_radio_id: ' + event.ai_radio_id + ', ai_episode_id: ' + event.ai_episode_id + ', ai_part_id: ' + event.ai_part_id
        );
        getPlayInfo(event.ai_part_id, event.ai_radio_id, event.ai_episode_id);
      }
    );

    const connectStateListener = DeviceEventEmitter.addListener(WEBSOCKET_STATE.CONNECT_STATE, (result: boolean) => {
      setState(prevState => ({ ...prevState, isConnected: result }));
      isConnectedStaticRef.current = result;
      NativeLog.d('websocket_service', 'ai agent connect state: ' + result);
      if (result) {
        sendTypeEvent();
      }
    });

    const connectErrorListener = DeviceEventEmitter.addListener(WEBSOCKET_STATE.CONNECT_ERROR, (errCode: number) => {
      NativeLog.d('websocket_service', 'ai agent connect error: ' + errCode);
    });

    const textMessageListener = DeviceEventEmitter.addListener(WEBSOCKET_STATE.TEXT_MESSAGE, async (message: string) => {
      try {
        const response = JSON.parse(message);
        const directive = response.directive;

        NativeLog.d('websocket_service', 'receive text message: ' + message);

        if (directive.name == 'WrittenAnswer') {
          const writtenAnswerDirective = directive as WrittenAnswerDirective;

          if (writtenAnswerDirective.payload.business == 'title') {
            aiTitleRef.current = writtenAnswerDirective.payload.text;
            NativeLog.d('websocket_service', ' The value of aiTitleRef is ' + aiTitleRef.current);
          }

          if (writtenAnswerDirective.payload.business == 'part') {
            if (!isSendPalyRef.current && writtenAnswerDirective.payload.radioId != null && writtenAnswerDirective.payload.episodeId != null) {
              isSendPalyRef.current = true;
              NativeLog.d(
                'websocket_service',
                'enqueuePlayAiRadio2, radioid: ' + writtenAnswerDirective.payload.radioId + ', episodeid: ' + writtenAnswerDirective.payload.episodeId
              );

              let promise = null;
              let sceneName = '';
              if (aiChannelStateRef.current === FRAMEWORK_STATUS.AICHANNEL_CREATING) {
                sceneName = 'IOVCreateAIRadio';
              } else if (aiChannelStateRef.current === FRAMEWORK_STATUS.AICHANNEL_UPDATING) {
                sceneName = 'AiRadio';
              }
              promise = NativeAgent.enqueuePlayAiRadio2(
                writtenAnswerDirective.payload.radioId,
                writtenAnswerDirective.payload.episodeId,
                'xiaoya',
                null,
                sceneName
              );

              promise
                .then((res: any) => {
                  NativeLog.d('websocket_service', 'enqueuePlayAiRadio2 completed successfully: ' + res);
                })
                .catch((err: any) => {
                  NativeLog.d('websocket_service', 'enqueuePlayAiRadio2 completed unsuccessfully.: ' + err);
                });
            }

            NativeLog.d(
              'websocket_service',
              'addAiRadioPart2, radioid: ' +
              writtenAnswerDirective.payload.radioId +
              ', episodeid: ' +
              writtenAnswerDirective.payload.episodeId +
              ', id: ' +
              writtenAnswerDirective.payload.id +
              ', text: ' +
              writtenAnswerDirective.payload.text
            );

            let promise2 = NativeRNAudioPlayer.addAiRadioPart2(
              writtenAnswerDirective.payload.radioId,
              writtenAnswerDirective.payload.episodeId,
              writtenAnswerDirective.payload.id,
              writtenAnswerDirective.payload.text,
              null,
              null,
              null,
              writtenAnswerDirective.messageId,
              'aiRadio',
              aiTitleRef.current
            );
            promise2
              .then((res: any) => {
                NativeLog.d('websocket_service', 'add part successfully: ' + res);
              })
              .catch((err: any) => {
                NativeLog.d('websocket_service', 'sdk add part unsuccessfully: ' + err);
              });
          }

          if (writtenAnswerDirective.payload.final) {
            isSendPalyRef.current = false;
            aiTitleRef.current = null;
            let currentRadioID = writtenAnswerDirective.payload.radioId;
            NativeLog.d('websocket_service', 'Getting the airaido framework is now complete.');
            if (aiChannelStateRef.current === FRAMEWORK_STATUS.AICHANNEL_CREATING) {
              setState(prevState => ({ ...prevState, createRadioID: currentRadioID }));
              const aiChannel = await fetchAIChannels(GET_AICHANNEL_PAGE_SOURCE.CREATE_AI_CHANNEL, RADIO_TYPE.SUBSCRIBE);
              if (aiChannel) {
                updateAIChannelStatus(AI_CHANNEL_STATUS.LOADED);
                NativeLog.d('websocket_service', 'Getting the airaido framework is now complete, get the radio list');
                aiChannel.forEach((item, index) => {
                  if (item.radio_id == currentRadioID) {
                    NativeLog.d(
                      `websocket_service`,
                      `current created radio ${index} information:
                        radio_id: ${item.radio_id}
                        title: ${item.title}
                        tag: ${item.tag}
                        cover: ${item.cover}
                        type: ${item.type}
                        subscribe: ${item.subscribe}
                        creator_uid: ${item.creator_uid}
                        episode_id: ${item.episode_id}
                      `
                    );
                  }
                });
                aiChannelEventReport.channelCreateSuccess({
                  channelId: currentRadioID,
                  channelName: aiChannel[0].title,
                  currPage: "AIChannelListPage",
                  xmRequestId: ""
                })
                aiChannelStateRef.current = FRAMEWORK_STATUS.AICHANNEL_CREATE_COMPLETE;
                NativeLog.d('websocket_service', 'Set the state to AICHANNEL_CREATE_COMPLETE.');
              }
            }
            if (aiChannelStateRef.current === FRAMEWORK_STATUS.AICHANNEL_UPDATING) {
              setState(prevState => ({ ...prevState, createRadioID: currentRadioID }));
              updateAIChannelStatus(AI_CHANNEL_STATUS.LOADED);
              aiChannelStateRef.current = FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE;
              NativeLog.d('websocket_service', 'Set the state to AICHANNEL_UPDAT_COMPLETE.');
            }
          }
        }

        if (directive.name == 'Error') {
          NativeLog.d('websocket_service', 'The result of creating airaido is a failure.');
          ToastAndroid.show('电台获取失败', ToastAndroid.SHORT);
          isSendPalyRef.current = false;
          aiTitleRef.current = null;
          updateAIChannelStatus(AI_CHANNEL_STATUS.ERROR);
        }

        if (directive.name == 'Intent') {
          NativeLog.d('airadio_create', 'intent message: ' + message);
        }
      } catch (error) {
        NativeLog.d('airadio_create', 'The result of resolving the WebSocket message is a failure, and the failure message is : ' + error);
        console.error('Failed to parse message:', error);
      }
    });

    return () => {
      loadAIRadioPartSubscription.remove();
      connectStateListener.remove();
      connectErrorListener.remove();
      textMessageListener.remove();
    };
  }, []);

  const _getEpisodeInfo = async (radio_id: string): Promise<EpisodeResponse> => {
    try {
      const response = await getAIRaidoEpisode(radio_id);
      return JSON.parse(response) as EpisodeResponse;
    } catch (error) {
      NativeLog.d('websocket_service', 'The result of getting the AI radio episode is a failure, and the failure message is: ' + error);
      throw error;
    }
  };

  const loadEpisodeListInfo = async (radio_id: string): Promise<number> => {
    aiChannelStateRef.current = FRAMEWORK_STATUS.AICHANNEL_IDEL;
    updateAIChannelStatus(AI_CHANNEL_STATUS.LOADING);
    const episodeInfo = await _getEpisodeInfo(radio_id);
    NativeLog.d('websocket_service', 'The status of getting episodeInfo is ' + episodeInfo.status);
    if (episodeInfo.status === 3) {
      NativeLog.d('websocket_service', 'send websocket event: ' + radio_id);
      updateAiChannel(radio_id);
      return FRAMEWORK_STATUS.AICHANNEL_UPDATING;
    }
    if (episodeInfo.status == 7) {
      ToastAndroid.show('电台获取失败', ToastAndroid.SHORT);
      NativeLog.d('websocket_service', 'The result of loading episode list is a failure. status: ' + episodeInfo.status);
      aiChannelStateRef.current = FRAMEWORK_STATUS.AICHANNEL_FAIL;
      updateAIChannelStatus(AI_CHANNEL_STATUS.ERROR);
      return FRAMEWORK_STATUS.AICHANNEL_FAIL;
    }
    if (episodeInfo.part_list != null) {
      let promise = NativeRNAudioPlayer.playWithAiRadio2(
        episodeInfo.radio_id + '',
        episodeInfo.episode_id + '',
        '',
        'xiaoya',
        episodeInfo.title + '',
        'AiRadio'
      );

      NativeLog.d('websocket_service', 'episodeInfo List data: ' + JSON.stringify(episodeInfo));

      promise
        .then((res: any) => {
          NativeLog.d('websocket_service', 'The result of playing episodeInfo is a success: ' + res);
        })
        .catch((err: any) => {
          NativeLog.d('websocket_service', 'The result of playing episodeInfo is a failure: ' + err);
        });

      for (const part of episodeInfo.part_list) {
        try {
          let promise = NativeRNAudioPlayer.addAiRadioPart2(
            episodeInfo.radio_id + '',
            episodeInfo.episode_id + '',
            part.part_id + '',
            part.title + '',
            part.play_url,
            part.text + '',
            part.track_id == null ? null : part.track_id + '',
            null,
            'aiRadio',
            episodeInfo.title + ''
          );

          promise
            .then((res: any) => {
              NativeLog.d('websocket_service', 'The result of adding part is a success: ' + res);
            })
            .catch((err: any) => {
              NativeLog.d('websocket_service', '1 The result of adding part is a failure: ' + err);
            });
        } catch (error) {
          NativeLog.d('websocket_service', '2 The result of adding part is a failure: ' + error);
        }
      }
      aiChannelStateRef.current = FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE;
      updateAIChannelStatus(AI_CHANNEL_STATUS.LOADED);
      return FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE;
    }
    if (retryCountRef.current >= maxRetries) {
      NativeLog.d('websocket_service', 'Max polling retries reached');
      ToastAndroid.show('电台获取失败', ToastAndroid.SHORT);
      aiChannelStateRef.current = FRAMEWORK_STATUS.AICHANNEL_FAIL;
      updateAIChannelStatus(AI_CHANNEL_STATUS.ERROR);
      return FRAMEWORK_STATUS.AICHANNEL_FAIL;
    }
    retryCountRef.current++;
    try {
      await new Promise(resolve => setTimeout(resolve, pollingInterval));
      return await loadEpisodeListInfo(radio_id);
    } catch (error) {
      NativeLog.d('websocket_service', 'The result of polling episode info is a failure: ' + error);
      aiChannelStateRef.current = FRAMEWORK_STATUS.AICHANNEL_FAIL;
      return FRAMEWORK_STATUS.AICHANNEL_FAIL;
    }
  };

  const fetchAIChannels = async (page_source: string, radio_type: string): Promise<AIChannelItem[] | null> => {
    try {
      const { fetchMyChannels, fetchRecommendChannels } = useAIChannel.getState();
      let force = false;
      if (page_source === GET_AICHANNEL_PAGE_SOURCE.CREATE_AI_CHANNEL) {
        force = true;
      }
      if (radio_type === RADIO_TYPE.SUBSCRIBE) {
        const channels = await fetchMyChannels(force, 1);
        NativeLog.d('airadio_create', 'return my radio list: ' + channels);
        return channels;
      }
      if (radio_type === RADIO_TYPE.OFFICIAL) {
        const channels = await fetchRecommendChannels(force, 1);
        NativeLog.d('airadio_create', 'return recommended radio list: ' + channels);
        return channels;
      }
      return null;
    } catch (error) {
      console.error('Failed to fetch my AI channels:', error);
      return null;
    }
  };

  const handleLoadMore = async (type: string) => {
    const { fetchMyChannels, fetchRecommendChannels, myListPageNo, recommendListPageNo, myListNoMore, recommendListNoMore } = useAIChannel.getState();
    if (type === RADIO_TYPE.SUBSCRIBE) {
      NativeLog.d('airadio_load_more', 'handleLoadMore my radio list: ' + myListPageNo + ', myListNoMore: ' + myListNoMore);
      if (myListNoMore) {
        return;
      }
      await fetchMyChannels(true, myListPageNo + 1);
    } else if (type === RADIO_TYPE.OFFICIAL) {
      if (recommendListNoMore) {
        return;
      }
      NativeLog.d('airadio_load_more', 'handleLoadMore recommended radio list: ' + recommendListPageNo + ', recommendListNoMore: ' + recommendListNoMore);
      await fetchRecommendChannels(true, recommendListPageNo + 1);
    }
  };

  const updateCurrentRadioType = (radioType: string) => {
    setState(prevState => ({ ...prevState, currentRadioType: radioType }));
  };

  const updateCurrentRadioID = (radioID: string) => {
    setState(prevState => ({ ...prevState, currentRadioID: radioID }));
  };

  return (
    <AiChannelInfoStatusContext.Provider value={state.aiChannelInfoStatus}>
      <ConnectedContext.Provider value={state.isConnected}>
        <CreateRadioIDContext.Provider value={state.createRadioID}>
          <CurrentRadioTypeContext.Provider value={state.currentRadioType}>
            <CurrentRadioIDContext.Provider value={state.currentRadioID}>
              <WebSocketContext.Provider
                value={{
                  connect,
                  createAiChannel,
                  getPlayInfo,
                  updateAiChannel,
                  loadEpisodeListInfo,
                  handleLoadMore,
                  updateAIChannelStatus,
                  updateCurrentRadioType,
                  updateCurrentRadioID,
                }}
              >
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

