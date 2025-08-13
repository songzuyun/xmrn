import React, { memo, useContext, useRef } from 'react'
import { StyleSheet, View, Image } from 'react-native'
import { FastImage, BetterImage } from '@xmly/rn-components'
import { ThemeContext } from "../../../context/themeContext";
import icon_cover_light from "../../../appImages/icon_cover_light";
import { xmCarUIEle } from "../../../utils/bigScreen";
import { Tag } from "../../../types/tabContent";
import useRNImage from '../../../hooks/useRNImage';
import icon_cover_dark from "../../../appImages/icon_cover_dark";
import vip_icon from '../../../appImages/vip_icon';

type Props = {
    cover?: string
    isDarkMode?: boolean
    tags?: Tag[] | null | undefined
    payType?: number
}

const CoverImage = ({
    cover,
    isDarkMode,
    tags,
    payType
}: Props) => {
    const imageRef = useRef<any>(null)
    const theme = useContext(ThemeContext)
    const { default_album_cover: defaultSource } = useRNImage()

    const picSize = xmCarUIEle(256)
    const coverSize = xmCarUIEle(290)

    const renderTag = () => {
        if (payType === 1 || payType === 4) {
            const width = xmCarUIEle(68)
            const height = xmCarUIEle(30)
            return (
                <View style={styles.tagWrapper}>
                    <Image
                        style={[styles.tagCover, { width, height }]}
                        source={vip_icon}
                    />
                </View>
            )
        } else {
            return null
        }
        // if (tags && tags.length > 0) {
        //     const width = (tags[0].height / tags[0].width) * xmCarUIEle(30)
        //     const height = xmCarUIEle(30)
        //     return (
        //         <View style={styles.tagWrapper}>
        //             <FastImage
        //                 key={tags[0].url}
        //                 style={[styles.tagCover, { width, height }]}
        //                 source={{ uri: tags[0].url }}
        //                 imgWidth={width}
        //                 imgHeight={height}
        //             />
        //         </View>
        //     )
        // } else {
        //     return null
        // }
    }

    const coverContent = (
        <View style={[styles.cover, { width: picSize, height: picSize }]}>
            <FastImage
                style={[styles.cover, { width: picSize, height: picSize, position: 'absolute' }]}
                source={defaultSource}
                resizeMode="cover" />

            {cover ? (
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
                    source={{ uri: cover }}
                    resizeMode="cover"
                    onError={() => console.log('图片加载失败: ', cover)}
                    imgWidth={picSize}
                    imgHeight={picSize}
                />
            ) : null}
        </View>
    );

    return (
        <View style={[styles.container, { width: coverSize, height: picSize }]}>
            {coverContent}
            <FastImage
                style={[
                    styles.coverMask,
                    {
                        tintColor: theme.cover_mask_color,
                        width: xmCarUIEle(54)
                    }
                ]}
                resizeMode='cover'
                source={isDarkMode ? icon_cover_dark : icon_cover_light}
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
        prevProps.cover === nextProps.cover,
        prevProps.isDarkMode == nextProps.isDarkMode
    );
};

export default memo(CoverImage, arePropsEqual)
