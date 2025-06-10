import {NativeModules} from "react-native";
import NativeHttp from '../specs/NativeHttp'

export function requestAgentSug(limit: number = 3) {
    return NativeHttp.getRequest({url: `customized/api/v2/chat-xmly/generate-sug?limit=${limit}`})
}
