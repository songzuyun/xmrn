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

  async fetchMyChannels(force = true, page_no = 1) {
    const currentState = get();
    NativeModules.Log.d("aichannel_list", 'fetchMyChannels 当前状态:' + JSON.stringify({
      myList: currentState.myList,
      myListPageNo: currentState.myListPageNo,
      myFetchStatus: currentState.myFetchStatus
    }));

    // if (page_no === 1) {
    //   set((state) => ({
    //     myListNoMore: false,
    //     myList: null,
    //     myListPageNo: 1,
    //     myFetchStatus: FetchStatus.idle
    //   }));
    //   NativeModules.Log.d("aichannel_list", 'fetchMyChannels 重置状态完成');
    // }

    if (page_no > currentState.myListPageNo) {
      force = true;
    }

    if (force === false && currentState.myList === null) {
      force = true;
    }

    if (!force) {
      NativeModules.Log.d("aichannel_list", 'fetchMyChannels 返回缓存数据:' + JSON.stringify(currentState.myList));
      return currentState.myList;
    }

    set({ myFetchStatus: FetchStatus.loading });
    try {
      const response = await requestAIRaidoList('subscribe', page_no);
      const res: AIChannelResponse = JSON.parse(response);
      
      NativeModules.Log.d("aichannel_list", 'fetchMyChannels 请求响应:' + JSON.stringify(res));

      let resList;
      if (page_no > currentState.myListPageNo) {
        if (res.items === null || res.items.length === 0) {
          set({ myListNoMore: true });
        }
        resList = [...(currentState.myList ?? []), ...(res.items ?? [])];
      } else {
        resList = res.items ?? null;
      }

      NativeModules.Log.d("aichannel_list", 'fetchMyChannels 更新前状态:' + JSON.stringify({
        myList: currentState.myList,
        resList: resList
      }));

      set((state) => ({
        myListPageNo: res.page_no,
        myList: resList,
        myFetchStatus: FetchStatus.finished
      }));

      const newState = get();
      NativeModules.Log.d("aichannel_list", 'fetchMyChannels 更新后状态:' + JSON.stringify({
        myList: newState.myList,
        myListPageNo: newState.myListPageNo,
        myFetchStatus: newState.myFetchStatus
      }));

      return res.items ?? null;
    } catch (e) {
      console.error('fetchMyChannels error:', e);
      set({ myFetchStatus: FetchStatus.error });
      return null;
    }
  },

  async fetchRecommendChannels(force = true, page_no = 1) {
    const currentState = get();
    NativeModules.Log.d("aichannel_list", 'fetchRecommendChannels 当前状态:' + JSON.stringify({
      recommendList: currentState.recommendList,
      recommendListPageNo: currentState.recommendListPageNo,
      recommendFetchStatus: currentState.recommendFetchStatus
    }));

    // if (page_no === 1) {
    //   set((state) => ({
    //     recommendListNoMore: false,
    //     recommendList: null,
    //     recommendListPageNo: 1,
    //     recommendFetchStatus: FetchStatus.idle
    //   }));
    //   NativeModules.Log.d("aichannel_list", 'fetchRecommendChannels 重置状态完成');
    // }

    if (page_no > currentState.recommendListPageNo) {
      force = true;
    }

    if (force === false && currentState.recommendList === null) {
      force = true;
    }

    if (!force) {
      NativeModules.Log.d("aichannel_list", 'fetchRecommendChannels 返回缓存数据:' + JSON.stringify(currentState.recommendList));
      return currentState.recommendList;
    }

    set({ recommendFetchStatus: FetchStatus.loading });
    try {
      const response = await requestAIRaidoList('official', page_no);
      const res: AIChannelResponse = JSON.parse(response);
      
      NativeModules.Log.d("aichannel_list", 'fetchRecommendChannels 请求响应:' + JSON.stringify(res));

      let resList;
      if (page_no > currentState.recommendListPageNo) {
        if (res.items === null || res.items.length === 0) {
          set({ recommendListNoMore: true });
        }
        resList = [...(currentState.recommendList ?? []), ...(res.items ?? [])];
      } else {
        resList = res.items ?? null;
      }

      NativeModules.Log.d("aichannel_list", 'fetchRecommendChannels 更新前状态:' + JSON.stringify({
        recommendList: currentState.recommendList,
        resList: resList
      }));

      set((state) => ({
        recommendListPageNo: res.page_no,
        recommendList: resList,
        recommendFetchStatus: FetchStatus.finished
      }));

      const newState = get();
      NativeModules.Log.d("aichannel_list", 'fetchRecommendChannels 更新后状态:' + JSON.stringify({
        recommendList: newState.recommendList,
        recommendListPageNo: newState.recommendListPageNo,
        recommendFetchStatus: newState.recommendFetchStatus
      }));

      return res.items ?? null;
    } catch (e) {
      console.error('fetchRecommendChannels error:', e);
      set({ recommendFetchStatus: FetchStatus.error });
      return null;
    }
  }
}))

export default useAIChannel
