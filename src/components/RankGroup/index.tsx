import React from 'react'
import {StyleSheet, Text, View} from 'react-native'
import {xmCarUIEle} from '../../utils/bigScreen'
import RankItem from '../RankItem'
import {RankItemInfo, Ranks} from "../../types/rankInfo";
import {AlbumT} from "../../types/tabContent";
import ModuleHeader from "./ModuleHeader";

interface RankGroupProps {
    rankItemInfo: RankItemInfo
    onItemPress?: (item: AlbumT) => void
}

const RankGroup: React.FC<RankGroupProps> = ({rankItemInfo, onItemPress}) => {

    function handleJumpRankList() {

    }

    return (
        <View style={styles.container}>
            <View style={styles.itemsContainer}>
                <ModuleHeader label={rankItemInfo?.name} onPress={handleJumpRankList}/>
                {rankItemInfo?.album_list.slice(0, 3).map((item, index) => (
                    <RankItem
                        key={item.id}
                        rank={index + 1}
                        album={item}
                        onPress={() => onItemPress?.(item)}
                    />
                ))}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    itemsContainer: {
        padding: xmCarUIEle(32),
        backgroundColor: '#FFFFFF',
        borderRadius: xmCarUIEle(16)
    }
})

export default RankGroup
