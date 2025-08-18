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

    const [realUrl, setRealUrl] = useState<string | null>(null)

    // songzuyun todo获取支付h5
    useEffect(() => {
        if (schemeParam && userInfo) {
            const { user_id, ctei } = schemeParam || {}
            getOrderHB({ user_id, ctei, third_user_id: safetyToString(userInfo?.detailInfo?.uid) }).then((res) => {
                console.log('-----res', res);
                // setRealUrl()
            }).catch((err) => {
                console.log('----err', err);
            })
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
