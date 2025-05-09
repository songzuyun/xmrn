import {NativeModules} from "react-native";

export function requestAgentSug(limit: number = 3) {
    return NativeModules.Http.get({url: `customized/api/v2/chat-xmly/generate-sug?limit=${limit}`})
}
