import React, {memo, useContext, useEffect, useRef, useState} from 'react'
import {findNodeHandle, Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native'
import {FastImage, BetterImage} from '@xmly/rn-components'
import useApp from "../../../hooks/useApp";
import {ThemeContext} from "../../../context/themeContext";
import default_album_cover_dark from "../../../appImages/default_album_cover_dark";
import default_album_cover_light from "../../../appImages/default_album_cover_light";
import icon_cover_light from "../../../appImages/icon_cover_light";
import {xmCarUIEle} from "../../../utils/bigScreen";
import {Tag} from "../../../types/tabContent";

type Props = {
    cover?: string
    tags?: Tag[] | null | undefined
}

const CoverImage = ({
                        cover,
                        tags,
                    }: Props) => {
    const imageRef = useRef<any>(null)
    const theme = useContext(ThemeContext)
    const {isDarkMode} = useApp()

    const defaultSource = isDarkMode
        ? default_album_cover_dark
        : default_album_cover_light

    const picSize = xmCarUIEle(120)
    const coverSize = xmCarUIEle(132)

    const renderTag = () => {
        if (tags && tags.length > 0) {
            const width = (tags[0].height / tags[0].width) * xmCarUIEle(25)
            const height = xmCarUIEle(25)
            return (
                <View style={styles.tagWrapper}>
                    <FastImage
                        key={tags[0].url}
                        style={[styles.tagCover, {width, height}]}
                        source={{uri: tags[0].url}}
                        imgWidth={width}
                        imgHeight={height}
                    />
                </View>
            )
        } else {
            return null
        }
    }

    const coverContent = (
        <View style={[styles.cover, {width: picSize, height: picSize}]}>
            <FastImage
                style={[styles.cover, {width: picSize, height: picSize, position: 'absolute'}]}
                source={defaultSource}
                resizeMode="cover"/>

            {cover && (
                <BetterImage
                    ref={imageRef}
                    key={`${cover}-${picSize}`}
                    style={[
                        styles.cover,
                        {
                            width: picSize,
                            height: picSize,
                        }
                    ]}
                    source={{uri: cover}}
                    resizeMode="cover"
                    onError={() => console.log('图片加载失败: ', cover)}
                    imgWidth={picSize}
                    imgHeight={picSize}
                />
            )}
        </View>
    );

    return (
        <View style={[styles.container, {width: coverSize, height: picSize}]}>
            {coverContent}
            <Image
                style={[
                    styles.coverMask,
                    {
                        tintColor: theme.cover_mask_color,
                        width: xmCarUIEle(18)
                    }
                ]}
                resizeMode='cover'
                source={icon_cover_light}
            />
            {renderTag()}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        borderRadius: xmCarUIEle(6),
    },
    tagWrapper: {
        position: 'absolute',
        top: 0,
        left: 0,
    },
    tagCover: {
        borderTopLeftRadius: xmCarUIEle(6),
        overflow: 'hidden',
    },
    cover: {
        borderRadius: xmCarUIEle(6),
        overflow: 'hidden',
    },
    innerContent: {
        position: 'absolute',
        overflow: 'hidden',
        borderRadius: xmCarUIEle(6),
    },
    coverMask: {
        position: 'absolute',
        zIndex: 1,
        height: '100%',
        right: 0,
    },
})

// 自定义比较函数，只比较关键属性
const arePropsEqual = (prevProps: Props, nextProps: Props) => {
    // 必须比较的关键属性
    return (
        prevProps.cover === nextProps.cover
    );
};

export default memo(CoverImage, arePropsEqual)
