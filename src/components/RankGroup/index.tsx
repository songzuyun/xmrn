import React, {useContext} from 'react'
import {NativeModules, StyleSheet, Text, View} from 'react-native'
import {xmCarUIEle} from '../../utils/bigScreen'
import RankItem from '../RankItem'
import {RankItemInfo, Ranks} from "../../types/rankInfo";
import {AlbumT} from "../../types/tabContent";
import ModuleHeader from "./ModuleHeader";
import {useNavigation} from "@react-navigation/native";
import {RootNavigationProps} from "../../routes/type";
import {ThemeContext} from "../../context/themeContext";
import eventRankReport from '../../eventRankReport';

interface RankGroupProps {
    rankItemInfo: RankItemInfo
}

const RankGroup: React.FC<RankGroupProps> = ({rankItemInfo}) => {
    const navigation = useNavigation<RootNavigationProps>()
    const theme = useContext(ThemeContext)

    const handleJumpRankList=(index: number, album: AlbumT) => {
        navigation.navigate('AlbumDetailPage', {
            title: album.title,
            albumId: album.id,
        })
        //排行榜按道理可能是声音，专辑，主播，所以contentId可能是声音id，专辑id，主播id
        eventRankReport.rankListItemClick(
            rankItemInfo.rank_id.toString(),
            rankItemInfo.rank_id.toString(),
            rankItemInfo.name,
            album.id.toString(),
            album.title,
            '',
            '',
            index.toString(),
        )
    }

    const handleJumpRankGroup = () => {
        navigation.navigate('RankDetailPage', {
            title: rankItemInfo.name,
            rank_id: rankItemInfo.rank_id
        })
        eventRankReport.rankListMoreClick(rankItemInfo.rank_id.toString(), rankItemInfo.name)
    }

    return (
        <View style={[styles.container, {backgroundColor: theme.rank_group_bg_color}]}>
            <View style={styles.itemsContainer}>
                <ModuleHeader label={rankItemInfo?.name} onPress={handleJumpRankGroup}/>
                {rankItemInfo?.album_list.slice(0, 3).map((item, index) => (
                    <RankItem
                        key={item.id}
                        rank={index + 1}
                        album={item}
                        onPress={() => handleJumpRankList(index, item)}
                    />
                ))}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        borderRadius: xmCarUIEle(6)
    },
    itemsContainer: {
        padding: xmCarUIEle(32),
    }
})

export default RankGroup
