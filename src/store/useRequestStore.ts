import { NativeModules } from "react-native";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import NativeHttp from '../specs/NativeHttp'
import AsyncStorage from '@react-native-async-storage/async-storage'

// 请求公共参数
export const COMMON_PARAM_KEY = 'common_param_key'

export interface commonParamInterface {
  app_key: string;
  app_secret: string;
  device_id: string;
  device_id_type: string;
  client_os_type: string;
  version: string;
}


export type State = {
  commonParam: commonParamInterface | null;
};

type Action = {
  getCommonParam: () => void;
};

const initState: () => State = () => ({
  commonParam: null,
});

const useRequestStore = create<State & Action>()(
  immer((set, get) => ({
    ...initState(),

    init() {
      set(() => initState());
    },
    getCommonParam() {
      NativeHttp.getRequestCommonParam().then((res: any) => {
        AsyncStorage.setItem(COMMON_PARAM_KEY, res)
        // AsyncStorage.removeItem(COMMON_PARAM_KEY)
        set((state) => {
          state.commonParam = JSON.parse(res);
        });
        console.log("getCommonParam--->", res);
      });
    },
  }))
);

export default useRequestStore;
