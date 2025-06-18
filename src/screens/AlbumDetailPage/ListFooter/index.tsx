import React, {ReactNode, useContext, useRef} from 'react'
import {
    InViewPort,
    InViewPortCheckEmitter,
} from '@xmly/rn-components/dist/InViewPort'
import {Text, View, StyleSheet} from 'react-native'
import isEqual from 'lodash.isequal'
import {xmCarUIFont, xmCarUIVSpace} from '../../../utils/bigScreen'
import {ListFooterInViewPortGroupName} from '../../../constants'
import {ThemeContext} from '../../../context/themeContext'

type Props = {
    hasMore: boolean
    onShow?: () => void
    content?: () => ReactNode
}

const styles = StyleSheet.create({
    wrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: xmCarUIVSpace(40),
    },
    label: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: xmCarUIFont(26),
    },
    inViewPort: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
})

const ListFooter: React.FC<Props> = ({hasMore, onShow, content}) => {
    const isInView = useRef(false)
    const theme = useContext(ThemeContext)

    const handleOutViewPort = () => {
        isInView.current = false
    }

    const handleOnShow = () => {
        if (isInView.current) return
        if (onShow) {
            onShow()
        }
        isInView.current = true
    }

    const renderContent = () => {
        if (typeof content === 'function') {
            return content()
        } else {
            return (
                <View style={styles.wrapper}>
                    <Text
                        style={[styles.label, {color: theme.album_page_sub_title_color}]}>
                        {hasMore ? '加载中...' : '没有更多了'}
                    </Text>
                </View>
            )
        }
    }

    return (
        <InViewPort
            style={styles.inViewPort}
            group={ListFooterInViewPortGroupName}
            onInViewPort={handleOnShow}
            onOutViewPort={handleOutViewPort}
            checkEmitter={InViewPortCheckEmitter.event}>
            {renderContent()}
        </InViewPort>
    )
}

export default React.memo(ListFooter, isEqual)
