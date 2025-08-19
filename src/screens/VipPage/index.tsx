import {
    View,
    StyleSheet,
    Text,
    SafeAreaView,
    Image,
    DeviceEventEmitter,
} from 'react-native'
import Header from '../../components/Header'
import React, { useState, useEffect, useRef, useContext } from 'react'
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native'
import { ThemeContext } from "../../context/themeContext";
import { PageType } from "../../types/pageType";
import StatusBarView from '../../components/StatusBarView';
import NativePage from '../../specs/NativePage'
import MyWebView2NativeComponent from "../../specs/MyWebView2NativeComponent";
import { getOrderHB } from '../../services/api'
import useRequestStore from '../../store/useRequestStore'
import useApp from '../../hooks/useApp';
import { safetyToString } from "@xmly/rn-utils";
import { encryptWithAes, generate32Serial } from "../../utils";

interface RouteParams {
    title: string
}

type WebViewRouteProp = RouteProp<{ VipPage: RouteParams }, 'VipPage'>

const VipPage = () => {
    const route = useRoute<WebViewRouteProp>()
    const { title } = route.params
    const theme = useContext(ThemeContext)
    const navigation = useNavigation()

    const { schemeParam } = useRequestStore()
    const { userInfo } = useApp()
    const { detailInfo } = userInfo || {}
    const { uid } = detailInfo || {}

    const [realUrl, setRealUrl] = useState<string | null>(null)

    useEffect(() => {
        if (schemeParam && userInfo) {
            getPayUrl()
        }
    }, [])

    useEffect(() => {
        const interval = setInterval(() => {
            DeviceEventEmitter.emit('onUserInfoUpdated2')
        }, 5000);
        return () => {
            DeviceEventEmitter.emit('onUserInfoUpdated2') // 销毁前再调一次
            interval && clearInterval(interval)
        }
    }, [])


    const getPayUrl = async () => {
        try {

            const { user_id, ctei } = schemeParam || {}

            const secret = 'pS4l7YcvG45JswV+YRwJyg=='

            const transactionID = generate32Serial()
            const userID = user_id
            const spID = '20230007'
            const thirdUserID = uid
            const type = 3

            const params = { thirdUserID, transactionID, userID, ctei, spID, type }
            const paramsStr = JSON.stringify(params);

            const body = encryptWithAes(paramsStr, secret);

            const response = await fetch('http://49.65.125.7:8088/medium/orderservice/orderauth', {
                method: 'POST',
                headers: {
                    'Content-Type': 'text/plain'
                },
                body: body
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const res = await response.text();
            console.log(`---------res`, JSON.parse(res));
            const parseRes = JSON.parse(res)
            // 0：用户已订购，权益发放成功
            // 9303：未订购，返回
            // 9304：用户已订购，权益发放失败
            // 9305：云享账号未登录
            // 其他则为失败
            const { pageUrl, resultCode } = parseRes || {}

            setRealUrl(pageUrl)

        } catch (error) {
            console.error('--------error', error);
        }
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg_color }]}>
            <StatusBarView />
            <Header title={title} />
            {realUrl &&
                <MyWebView2NativeComponent
                    sourceURL={realUrl}
                    style={styles.webview}
                    onScriptLoaded={() => {
                        console.log('-------onScriptLoaded');
                    }}
                />
            }
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    webview: {
        width: '100%',
        height: '100%'
    },

})

export default VipPage
