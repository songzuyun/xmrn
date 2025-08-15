import { NativeModules, Alert } from "react-native";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import NativeHttp from '../specs/NativeHttp'
import NativeSchemeCallBack from '../specs/NativeSchemeCallBack'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getRefresshToken } from "../services/api";
import { getParamsFromUrl } from "../utils";


// 请求公共参数
export const COMMON_PARAM_KEY = 'common_param_key'
export const USER_PARAM_KEY = 'user_param_key'
export const SCHEME_PARAM_KEY = 'scheme_param_key'
export interface commonParamInterface {
  app_key: string;
  app_secret: string;
  app_key_js: string;
  app_secret_js: string;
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
  update_time: number
}

export interface schemeParamInterface {
  mobile: string;
  user_id: string;
  ctei: string;
  album_id: string;
  timestamp: string
}

export type State = {
  commonParam: commonParamInterface | null,
  userData: userParamInterface | null
  schemeParam: schemeParamInterface | null
  refreshTag: boolean
};

type Action = {
  getCommonParam: () => any,
  getSchemeParam: () => any,
  setUserParam: (data: userParamInterface) => void
  refreshToken: () => void,
};

const initState: () => State = () => ({
  commonParam: null,
  userData: null,
  schemeParam: null,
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
          console.log('------getRequestCommonParam', res);
          if (res && res !== 'null') {
            AsyncStorage.setItem(COMMON_PARAM_KEY, res)
            set((state) => {
              state.commonParam = JSON.parse(res);
            });
            resolve(res)
          } else {
            AsyncStorage.removeItem(COMMON_PARAM_KEY)
            set((state) => {
              state.commonParam = null
            });
            reject()
          }
        });
      })
    },
    getSchemeParam() {
      return new Promise((resolve, reject) => {
        NativeSchemeCallBack.getSchemeParams().then((res: any) => {
          console.log('------getSchemeParams', res);
          if (res && res !== 'null') {
            const params = getParamsFromUrl(res)
            const result = {
              timestamp: params.timestamp,
              mobile: params.mobile,
              user_id: params.user_id,
              ctei: params.ctei,
              album_id: params.album_id,
            } as schemeParamInterface
            AsyncStorage.setItem(SCHEME_PARAM_KEY, JSON.stringify(result))
            set((state) => {
              state.schemeParam = result;
            });
            resolve(res)
          } else {
            AsyncStorage.removeItem(SCHEME_PARAM_KEY)
            set((state) => {
              state.schemeParam = null;
            });
            reject()
          }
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
