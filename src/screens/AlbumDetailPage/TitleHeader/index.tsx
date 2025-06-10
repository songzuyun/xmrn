import {Image, NativeModules, StyleSheet, Text, TouchableOpacity, View} from 'react-native'
import React, {useContext} from 'react'
import {Touch} from '@xmly/rn-components'
import {useNavigation} from '@react-navigation/native'
import {ThemeContext} from "../../../context/themeContext";
import useApp from "../../../hooks/useApp";
import {xmCarUIEle, xmCarUIHSpace, xmCarUIShortFont, xmCarUIVSpace} from "../../../utils/bigScreen";
import icon_arrow_right from "../../../appImages/icon_arrow_right";
import GlobalText from "../../../components/GlobalText";
import IconFont from "../../../components/IconFont";
import {IconMap} from "../../../constants/iconMap";
import NativePage from '../../../specs/NativePage';

interface Props {
    title?: string;
    isSubscribed: boolean;
    onSubscribeClick?: () => void;
}

const TitleHeader = ({title, isSubscribed, onSubscribeClick}: Props) => {
    const theme = useContext(ThemeContext)
    const navigation = useNavigation()
    const {nativeInfo} = useApp()
    const handlePress = () => {
        navigation.goBack()
        if (
            nativeInfo.initData?.title &&
            nativeInfo.initData?.cardid &&
            nativeInfo.initData?.cardSegmentId
        ) {
            // 直接打开二级页，需销毁RN容器
            NativePage.finish(1, "")
        }
    }

    const renderSubscribeView = () => {
        return (
            <TouchableOpacity
                activeOpacity={1}
                style={[styles.subscribeButton, {backgroundColor: theme.select_tab_btn_color}]}
                onPress={onSubscribeClick}>
                {getSubscribeButtonContent()}
            </TouchableOpacity>)
    }

    const getSubscribeButtonContent = () => {
        return (
            <View style={styles.subscribeButtonContent}>
                {!isSubscribed && <IconFont iconName={IconMap.icon_playbar_subscribe}
                                            style={[styles.subscribeIcon, {color: theme.titleColor}]}/>}
                <Text style={[styles.subscribeButtonText, {color: theme.titleColor}]}>
                    {isSubscribed ? '已订阅' : '免费订阅'}
                </Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <Touch
                onPress={handlePress}
                hitSlop={{
                    top: xmCarUIVSpace(20),
                    bottom: xmCarUIVSpace(20),
                    left: xmCarUIHSpace(20),
                    right: xmCarUIHSpace(20),
                }}>
                <Image
                    source={icon_arrow_right}
                    style={[styles.iconArrow, {tintColor: theme.headerIconColor}]}
                />
            </Touch>
            <GlobalText onPress={handlePress} style={[styles.title, {color: theme.module_title_color}]}
                        numberOfLines={1}>
                {title}
            </GlobalText>
            {renderSubscribeView()}
        </View>
    )
}

export default TitleHeader

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginTop: xmCarUIEle(48),
        height: xmCarUIEle(88),
        marginStart: xmCarUIEle(50),
        marginBottom: xmCarUIEle(30),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    iconArrow: {
        width: xmCarUIEle(48),
        height: xmCarUIEle(48),
        marginRight: xmCarUIHSpace(12),
        lineHeight: xmCarUIEle(48),
    },
    title: {
        fontSize: xmCarUIEle(36),
        fontWeight: 'bold',
        flex: 1,
        lineHeight: xmCarUIEle(46),
    },
    subscribeButton: {
        height: xmCarUIEle(64),
        width: xmCarUIEle(240),
        borderRadius: xmCarUIEle(6),
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: xmCarUIEle(56),
    },
    subscribeButtonText: {
        fontSize: xmCarUIEle(24),
        fontWeight: '500',
        lineHeight: xmCarUIShortFont(30),
    },
    subscribeButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    subscribeIcon: {
        fontSize: xmCarUIShortFont(24),
        marginRight: xmCarUIEle(16),
        color: '#131313',
        lineHeight: xmCarUIShortFont(24),
    },
})
