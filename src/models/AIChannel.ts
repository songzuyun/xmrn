import { create } from 'zustand'
import requestAIRaidoList from '../services/requestAIRaidoList'
import { NativeModules } from 'react-native'

export enum FetchStatus {
  idle = 'idle',
  loading = 'loading',
  finished = 'finished',
  error = 'error',
}

export interface AIChannelItem {
  type: string
  title: string
  tag: string
  cover: string
  radio_id: string
  episode_id: string
  subscribe: boolean
  status: number
  creator_uid: string
}

interface AIChannelResponse {
  code: string
  msg: string
  sub_code: string
  total: number
  page_no: number
  page_size: number
  pages: number
  items: AIChannelItem[]
}

interface AIChannelState {
  myList: AIChannelItem[] | null
  recommendList: AIChannelItem[] | null
  myListPageNo: number
  recommendListPageNo: number
  myListNoMore: boolean,
  recommendListNoMore: boolean,
  myFetchStatus: FetchStatus
  recommendFetchStatus: FetchStatus
  fetchMyChannels: (force?: boolean, page_no?: number) => Promise<AIChannelItem[] | null>
  fetchRecommendChannels: (force?: boolean, page_no?: number) => Promise<AIChannelItem[] | null>
  clearMyList: () => void
}

const useAIChannel = create<AIChannelState>((set, get) => ({
  myList: null,
  recommendList: null,
  myListPageNo: 1,
  recommendListPageNo: 1,
  myListNoMore: false,
  recommendListNoMore: false,
  myFetchStatus: FetchStatus.idle,
  recommendFetchStatus: FetchStatus.idle,

  clearMyList: () => {
    set({ myList: null, myListPageNo: 1, myListNoMore: false, myFetchStatus: FetchStatus.idle });
  },

  async fetchMyChannels(force = true, page_no = 1) {

    set({ myFetchStatus: FetchStatus.loading });

    NativeModules.Log.d("aichannel_list", 'fetchMyChannels 获取我的电台列表');

    const currentState = get();

    if (page_no > currentState.myListPageNo) {
      force = true;
    }

    if (force === false && currentState.myList === null) {
      force = true;
    }

    if (!force) {
      NativeModules.Log.d("aichannel_list", 'fetchMyChannels 返回缓存数据:' + JSON.stringify(currentState.myList));
      set({ myFetchStatus: FetchStatus.finished });
      return currentState.myList;
    }

    
    try {
      NativeModules.Log.d("aichannel_list", '请求网络数据');
      const response = await requestAIRaidoList('subscribe', page_no);
      const res: AIChannelResponse = JSON.parse(response);

    //   if (page_no === 1) {
    //     set((state) => ({
    //       myListNoMore: false,
    //       myList: null,
    //       myListPageNo: 1,
    //       myFetchStatus: FetchStatus.idle
    //     }));
    //     NativeModules.Log.d("aichannel_list", 'fetchMyChannels 重置状态完成');
    // }
      
      let resList;
      if (page_no > currentState.myListPageNo) {
        if (res.items === null || res.items.length === 0) {
          set({ myListNoMore: true });
        }else {
          set({ myListNoMore: false });
        }
        resList = [...(currentState.myList ?? []), ...(res.items ?? [])];
      } else {
        resList = res.items ?? null;
      }

      NativeModules.Log.d("aichannel_list", 'fetchMyChannels 线上数据:' + JSON.stringify(resList));

      set((state) => ({
        myListPageNo: res.page_no,
        myList: resList,
        myFetchStatus: FetchStatus.finished
      }));

      return res.items ?? null;
    } catch (e) {
      console.error('fetchMyChannels error:', e);
      set({ myFetchStatus: FetchStatus.error });
      return null;
    }
  },

  async fetchRecommendChannels(force = true, page_no = 1) {

    set({ recommendFetchStatus: FetchStatus.loading });

    const currentState = get();

    if (page_no > currentState.recommendListPageNo) {
      force = true;
    }

    if (force === false && currentState.recommendList === null) {
      force = true;
    }

    if (!force) {
      set({ recommendFetchStatus: FetchStatus.finished });
      return currentState.recommendList;
    }

    try {
      const response = await requestAIRaidoList('official', page_no);
      const res: AIChannelResponse = JSON.parse(response);

      // if (page_no === 1) {
      //   set((state) => ({
      //     recommendListNoMore: false,
      //     recommendList: null,
      //     recommendListPageNo: 1,
      //     recommendFetchStatus: FetchStatus.idle
      //   }));
      // }
      
      let resList;
      if (page_no > currentState.recommendListPageNo) {
        if (res.items === null || res.items.length === 0) {
          set({ recommendListNoMore: true });
        }else {
          set({ recommendListNoMore: false });
        }
        resList = [...(currentState.recommendList ?? []), ...(res.items ?? [])];
      } else {
        resList = res.items ?? null;
      }

      set((state) => ({
        recommendListPageNo: res.page_no,
        recommendList: resList,
        recommendFetchStatus: FetchStatus.finished
      }));

      NativeModules.Log.d("aichannel_list", 'fetchRecommendChannels 线上数据:' + JSON.stringify(resList));

      return res.items ?? null;
    } catch (e) {
      console.error('fetchRecommendChannels error:', e);
      set({ recommendFetchStatus: FetchStatus.error });
      return null;
    }
  }
}))

export default useAIChannel
