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

interface RouteParams {
    title: string
    sourceURL: string
    isVip?: boolean
}

type WebViewRouteProp = RouteProp<{ WebViewPage: RouteParams }, 'WebViewPage'>

const WebViewPage = () => {
    const route = useRoute<WebViewRouteProp>()
    const { title, sourceURL, isVip = false } = route.params
    const theme = useContext(ThemeContext)
    const navigation = useNavigation()

    useEffect(() => {
        if (!isVip) return
        const interval = setInterval(() => {
            DeviceEventEmitter.emit('onUserInfoUpdated2')
        }, 5000);
        return () => {
            interval && clearInterval(interval)
        }
    }, [])

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg_color }]}>
            <StatusBarView />
            <Header title={title} />
            <MyWebView2NativeComponent
                sourceURL={sourceURL}
                style={styles.webview}
                onScriptLoaded={() => {
                    console.log('-------onScriptLoaded');
                }}
            />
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

export default WebViewPage
