import { NativeModules } from "react-native";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import NativeHttp from '../specs/NativeHttp'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getAppInfo } from "../services/api";

// 请求公共参数
export const COMMON_PARAM_KEY = 'common_param_key'

// songzuyun todo
export interface appInfoInterface {
  app_key: string;
  app_secret: string;
  device_id: string;
  device_id_type: string;
  client_os_type: string;
  version: string;
}


export type State = {
  appInfo: appInfoInterface | null
};

type Action = {
  getAppInfo: () => void;
};

const initState: () => State = () => ({
  commonParam: null,
  appInfo: null,

});

const useRequestStore = create<State & Action>()(
  immer((set, get) => ({
    ...initState(),

    init() {
      set(() => initState());
    },
    getAppInfo() {
      getAppInfo().then((res: any) => {
        set((state) => {
          state.appInfo = res.data
        });
        console.log("getAppInfo--->", res);
      });
    },
  }))
);

export default useRequestStore;
