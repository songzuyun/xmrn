import {View, StyleSheet, NativeModules, Image, Text} from 'react-native'
import React, {memo, useContext} from 'react'
import isEqual from 'lodash.isequal'
import {Touch} from '@xmly/rn-components'
import {numberToString} from '@xmly/rn-utils'
import {useAlbumLayout} from "../../../context/AlbumlayoutContext";
import {ThemeContext} from "../../../context/themeContext";
import {SubscribeItemData} from "../../../types/tabContent";
import CoverImage from "../../../components/CoverImage";
import icon_play2 from "../../../appImages/icon_play2";
import {xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIVSpace} from "../../../utils/bigScreen";
import GlobalText from "../../../components/GlobalText";
import {useNavigation} from '@react-navigation/native'
import {RootNavigationProps} from '../../../routes/type'

type Props = {
    album?: SubscribeItemData | null
}

const AlbumItem = ({album,}: Props) => {
    const theme = useContext(ThemeContext)
    const {albumItemWidth} = useAlbumLayout();
    const navigation = useNavigation<RootNavigationProps>()

    if (!album) {
        return null
    }

    const handleJumpAlbumPage = () => {
        // navigation.navigate('AlbumDetailPage', {
        //     title: album.title,
        //     albumId: album.id,
        // })
        let url = `tingcar://open?msg_type=album&album_id=${album.id}`
        if (album.play_source !== null) {
            url += `&play_source=${album.play_source}`
        }
        NativeModules.Page.start(url)
    }

    return (
        <Touch activeOpacity={1} onPress={handleJumpAlbumPage}>
            <View style={[styles.container, {width: albumItemWidth}]}>
                <CoverImage
                    cover={album.cover.large?.url ?? album.cover.middle?.url}
                    playCount={album.play_count}
                    tags={album.subscript_configs}
                    playerId={album.id.toString()}
                />
                <View style={styles.contentContainer}>
                    <GlobalText
                        style={[styles.title, {color: theme.item_title_color}]}
                        numberOfLines={2}>
                        {album.title}
                    </GlobalText>
                    <View style={[styles.playButton, {display: 'none'}]}>
                        <Image style={styles.playIcon} source={icon_play2}/>
                        <GlobalText
                            style={[styles.playCount, {color: theme.regularTextColor}]}
                            numberOfLines={1}>
                            {numberToString(album.play_count)}
                        </GlobalText>
                    </View>
                </View>
            </View>
        </Touch>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginBottom: xmCarUIVSpace(32),
    },
    contentContainer: {
        marginTop: xmCarUIVSpace(16),
    },
    title: {
        fontSize: xmCarUIFont(24),
        lineHeight: xmCarUIFont(34),
        fontWeight: '500',
    },
    playButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: xmCarUIVSpace(8),
        backgroundColor: 'rgba(0, 0, 0, 0.1)',
        paddingHorizontal: xmCarUIHSpace(8),
        paddingVertical: xmCarUIVSpace(4),
        borderRadius: xmCarUIEle(4),
        alignSelf: 'flex-start',
    },
    playIcon: {
        width: xmCarUIEle(24),
        height: xmCarUIEle(24),
        marginRight: xmCarUIHSpace(8),
    },
    playCount: {
        fontSize: xmCarUIFont(22),
        lineHeight: xmCarUIFont(28),
    },
})

export default memo(AlbumItem, isEqual)
