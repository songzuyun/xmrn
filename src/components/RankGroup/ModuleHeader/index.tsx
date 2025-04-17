import {Image, View, StyleSheet} from 'react-native'
import React, {memo, useContext} from 'react'
import isEqual from 'lodash.isequal'
import {Touch} from '@xmly/rn-components'
import {ThemeContext} from "../../../context/themeContext";
import GlobalText from "../../GlobalText";
import icon_header_arrow from "../../../appImages/icon_header_arrow";
import {xmCarUIEle, xmCarUIFont, xmCarUIHSpace} from "../../../utils/bigScreen";

type Props = {
    label: string
    onPress?: () => void
}

const ModuleHeader = ({label, onPress}: Props) => {
    const theme = useContext(ThemeContext)
    return (
        <Touch activeOpacity={1} onPress={onPress}>
            <View style={styles.container}>
                <GlobalText style={[styles.label, {color: theme.module_title_color}]}>
                    {label}
                </GlobalText>
                {onPress && <Image style={styles.arrowIcon} source={icon_header_arrow}/>}
            </View>
        </Touch>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    label: {
        fontSize: xmCarUIFont(32),
        fontWeight: 'bold',
        color: '#131313',
    },
    arrowIcon: {
        width: xmCarUIEle(16),
        height: xmCarUIEle(32),
        marginLeft: xmCarUIHSpace(8),
    },
})

export default memo(ModuleHeader, isEqual)
