import { NativeModules } from "react-native";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import NativeHttp from '../specs/NativeHttp'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getAppInfo } from "../services/api";

export interface appInfoInterface {
}


export type State = {
  appInfo: appInfoInterface | null
};

type Action = {
  getAppInfo: () => void;
};

const initState: () => State = () => ({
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
