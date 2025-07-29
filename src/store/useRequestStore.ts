import { NativeModules } from "react-native";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import NativeHttp from '../specs/NativeHttp'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getRefresshToken } from "../services/api";


// 请求公共参数
export const COMMON_PARAM_KEY = 'common_param_key'
export const USER_PARAM_KEY = 'user_param_key'
export interface commonParamInterface {
  app_key: string;
  app_secret: string;
  device_id: string;
  device_id_type: string;
  client_os_type: string;
  version: string;
}
export interface userParamInterface {
  uid: number;
  access_token: string
  refresh_token: string
  access_expired_at: number
}

export type State = {
  commonParam: commonParamInterface | null,
  userData: userParamInterface | null
  refreshTag: boolean
};

type Action = {
  getCommonParam: () => any,
  setUserParam: (data: userParamInterface) => void
  refreshToken: () => void,
};

const initState: () => State = () => ({
  commonParam: null,
  userData: null,
  refreshTag: false
});

const useRequestStore = create<State & Action>()(
  immer((set, get) => ({
    ...initState(),

    init() {
      set(() => initState());
    },
    getCommonParam() {
      return new Promise((resolve, reject) => {
        NativeHttp.getRequestCommonParam().then((res: any) => {
          AsyncStorage.setItem(COMMON_PARAM_KEY, res)
          set((state) => {
            state.commonParam = JSON.parse(res);
          });
          resolve(res)
        });
      })
    },
    setUserParam(data: userParamInterface) {
      AsyncStorage.setItem(USER_PARAM_KEY, JSON.stringify(data))
      set((state) => {
        state.userData = data;
      });
    },
    refreshToken() {
      const { userData, refreshTag, setUserParam } = get()
      const { refresh_token = '', access_expired_at = 0 } = userData || {}
      // 提前半个小时刷新token
      const currentTimestamp = Date.now();
      const anotherTimestamp = access_expired_at;
      const timeDifference = anotherTimestamp - currentTimestamp
      if (timeDifference > 1800000) return

      if (refreshTag) return
      set((state) => {
        state.refreshTag = true;
      });
      getRefresshToken({ refresh_token }).then(({ data: tokenRes }) => {
        // 更新请求公共参数
        const userParam = { uid: tokenRes.uid, access_token: tokenRes.access_token, refresh_token: tokenRes.refresh_token, access_expired_at: Date.now() + Number(tokenRes.expires_in) * 1000 } as userParamInterface
        setUserParam(userParam)
        set((state) => {
          state.refreshTag = false;
        });
      })
    }
  }))
);

export default useRequestStore;
