import {TrackT} from "../../../types/tabContent";
import {TabItem} from "../../../types/tab";
import React, {memo, useContext} from "react";
import {ThemeContext} from "../../../context/themeContext";
import {useAlbumLayout} from "../../../context/AlbumlayoutContext";
import {Touch} from "@xmly/rn-components";
import {StyleSheet, View} from "react-native";
import {xmCarUIEle, xmCarUIFont} from "../../../utils/bigScreen";
import CoverImage from "../../../components/CoverImage";
import isEqual from "lodash.isequal";
import GlobalText from "../../../components/GlobalText";

type Props = {
    track: TrackT
}

const TrackItem = ({track}: Props) => {
    const theme = useContext(ThemeContext)
    const {albumItemWidth} = useAlbumLayout();

    if (!track) {
        return null
    }

    const handleJumpTrackPage = () => {
    }

    return (
        <Touch activeOpacity={1} onPress={handleJumpTrackPage}>
            <View style={[
                styles.container,
                {
                    width: albumItemWidth > 0 ? albumItemWidth : xmCarUIEle(202.5),
                }
            ]}>
                <CoverImage cover={track.image?.url}/>
                <GlobalText
                    style={[styles.title, {
                        color: theme.item_title_color,
                        width: albumItemWidth > 0 ? albumItemWidth : undefined
                    }]}
                    numberOfLines={2}>
                    {track.title}
                </GlobalText>
            </View>
        </Touch>
    )
}

const styles = StyleSheet.create({
    container: {
        // 宽度和间距现在由useAlbumLayout提供
    },
    title: {
        marginTop: xmCarUIEle(10.7),
        fontSize: xmCarUIFont(29),
        lineHeight: xmCarUIEle(39.5),
        fontWeight: '500',
        color: '#444444',
    },
})
export default memo(TrackItem, isEqual)
