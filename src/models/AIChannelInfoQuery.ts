// import { NativeModules } from "react-native"
// import { FRAMEWORK_STATUS, useWebSocket } from "../context/webSocketService"
// import getAIRaidoEpisode from "../services/getAIRaidoEpisode"
// import useAIChannel, { AIChannelItem } from './AIChannel'
// import { useCallback } from 'react'

// interface Part {
//   part_id: string
//   title: string | null
//   play_duration: string | null
//   text: string
//   play_url: string | null
//   track_id: string | null
// }

// interface EpisodeResponse {
//   type: string
//   title: string
//   tag: string
//   cover: string
//   radio_id: number
//   subscribe: string
//   status: number
//   episode_id: string
//   generate_date: number
//   start: Part
//   part_list: Part[]
//   end: Part
// }

// /**
//  * 加载 AI 电台框架信息
//  * @param radio_id 电台ID
//  * @param radio_type 电台类型
//  * @param page_source 页面来源
//  */
// export const useAIChannelInfoQuery = () => {
//   const { updateAiChannel } = useWebSocket();
//   let retryCount = 0;

//   const _getEpisodeInfo = useCallback(async (radio_id: string): Promise<EpisodeResponse> => {
//     try {
//       const response = await getAIRaidoEpisode(radio_id);
//       return JSON.parse(response) as EpisodeResponse;
//     } catch (error) {
//       console.error('Failed to get AI radio episode:', error);
//       throw error;
//     }
//   }, []);

//   const loadAIChannelFrameWorkInfo = useCallback(async (radio_id: string, radio_type: string, page_source: string): Promise<number> => {
//     retryCount = 0;
//     const [AIChannelList, frameStatus] = await Promise.all([
//       fetchAIChannels(page_source, radio_type),
//       loadEpisodeListInfo(radio_id, updateAiChannel)
//     ]);
//     if (AIChannelList === null) {
//       return FRAMEWORK_STATUS.AICHANNEL_FAIL;
//     }
//     return frameStatus;
//   }, [updateAiChannel, _getEpisodeInfo]);

//   const loadEpisodeListInfo = useCallback(async (radio_id: string, updateAiChannelEvent: (radioId: string) => void): Promise<number> => {
//     const episodeInfo = await _getEpisodeInfo(radio_id);
//     NativeModules.Log.d("airadio_create", "episodeInfo status : " + episodeInfo.status);
//     if (episodeInfo.status === 3) {
//       NativeModules.Log.d("airadio_create", "调用websocket event: " + radio_id);
//       updateAiChannelEvent(radio_id);
//       return FRAMEWORK_STATUS.AICHANNEL_UPDATING;
//     }
//     if (episodeInfo.status === 7) {
//       return FRAMEWORK_STATUS.AICHANNEL_FAIL;
//     }
//     if (episodeInfo.part_list != null) {
//       return FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE;
//     }
//     if (retryCount >= maxRetries) {
//       console.log('Max polling retries reached');
//       return FRAMEWORK_STATUS.AICHANNEL_FAIL;
//     }
//     retryCount++;
//     try {
//       await new Promise(resolve => setTimeout(resolve, pollingInterval));
//       return await loadEpisodeListInfo(radio_id, updateAiChannelEvent);
//     } catch (error) {
//       console.error('Error polling episode info:', error);
//       return FRAMEWORK_STATUS.AICHANNEL_FAIL;
//     }
//   }, [updateAiChannel, _getEpisodeInfo]);

//   const fetchAIChannels = useCallback(async (page_source: string, radio_type: string): Promise<AIChannelItem[] | null> => {
//     try {
//       const { fetchMyChannels, fetchRecommendChannels } = useAIChannel.getState();
//       let force = false;
//       if (page_source === GET_AICHANNEL_PAGE_SOURCE.CREATE_AI_CHANNEL) {
//         force = true;
//       }
//       if (radio_type === RADIO_TYPE.SUBSCRIBE) {
//         const channels = await fetchMyChannels(force, 1);
//         NativeModules.Log.d("airadio_create", "返回我的电台列表：" + channels);
//         return channels;
//       }
//       if (radio_type === RADIO_TYPE.OFFICIAL) {
//         return await fetchRecommendChannels(force, 1);
//       }
//       return null;
//     } catch (error) {
//       console.error('Failed to fetch my AI channels:', error);
//       return null;
//     }
//   }, []);

//   const loadMoreAIChannels = useCallback(async (radio_type: string, page_no: number): Promise<AIChannelItem[] | null> => {
//     try {
//       const { fetchMyChannels, fetchRecommendChannels } = useAIChannel.getState();
//       if (radio_type === RADIO_TYPE.SUBSCRIBE) {
//         return await fetchMyChannels(true, page_no);
//       }
//       if (radio_type === RADIO_TYPE.OFFICIAL) {
//         return await fetchRecommendChannels(true, page_no);
//       }
//       return null;
//     } catch (error) {
//       console.error('Failed to fetch my AI channels:', error);
//       return null;
//     }
//   }, []);

//   const loadSigleEpisodeInfo = useCallback(async (part_id: string, radio_id: string, episode_id: string) => {
//     const episodeInfo = await _getEpisodeInfo(radio_id);
//     if (episodeInfo.part_list != null && episodeInfo.part_list.find((part: Part) => part.part_id === part_id && (part.play_url || part.track_id))) {
//       return;
//     }
//     const { getPlayInfo } = useWebSocket();
//     getPlayInfo(part_id, radio_id, episode_id);
//   }, [_getEpisodeInfo]);

//   return { loadAIChannelFrameWorkInfo, fetchAIChannels, loadMoreAIChannels, loadSigleEpisodeInfo };
// };

// export const GET_AICHANNEL_PAGE_SOURCE = {
//     MAIN_BANNER: 'main_banner',
//     CREATE_AI_CHANNEL: 'create_ai_channel',
//     AI_CHANNEL_LIST: 'ai_channel_list',
//     AI_CHANNEL_CHANGE: 'ai_channel_change', 
//     WEBSOCKET_CONNECT: 'websocket_connect',
// } as const;

// export const RADIO_TYPE = {
//     SUBSCRIBE: 'subscribe',
//     OFFICIAL: 'official',
// } as const;

// const maxRetries = 5;
// const pollingInterval = 5000; // 5 seconds




