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

interface RankGroupProps {
    rankItemInfo: RankItemInfo
}

const RankGroup: React.FC<RankGroupProps> = ({rankItemInfo}) => {
    const navigation = useNavigation<RootNavigationProps>()
    const theme = useContext(ThemeContext)

    const handleJumpRankList=(album: AlbumT) => {
        navigation.navigate('AlbumDetailPage', {
            title: album.title,
            albumId: album.id,
        })
    }

    const handleJumpRankGroup = () => {
        navigation.navigate('RankDetailPage', {
            title: rankItemInfo.name,
            rank_id: rankItemInfo.rank_id
        })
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
                        onPress={() => handleJumpRankList(item)}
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
