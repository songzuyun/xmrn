import React from 'react'
import {NativeModules, StyleSheet, Text, View} from 'react-native'
import {xmCarUIEle} from '../../utils/bigScreen'
import RankItem from '../RankItem'
import {RankItemInfo, Ranks} from "../../types/rankInfo";
import {AlbumT} from "../../types/tabContent";
import ModuleHeader from "./ModuleHeader";

interface RankGroupProps {
    rankItemInfo: RankItemInfo
}

const RankGroup: React.FC<RankGroupProps> = ({rankItemInfo}) => {

    const handleJumpRankList=(album: AlbumT) => {
        let url = `tingcar://open?msg_type=album&album_id=${album.id}`
        if (album.play_source !== null) {
            url += `&play_source=${album.play_source}`
        }
        NativeModules.Page.start(url,)
    }

    const handleJumpRankGroup = () => {
        NativeModules.Page.start(
            `tingcar://open?msg_type=rank&rank_id=${rankItemInfo.rank_id}&content_type=${
                rankItemInfo.content_type === 1
                    ? 'TRACK'
                    : rankItemInfo.content_type === 2
                        ? 'ALBUM'
                        : ''
            }`,
        )
    }

    return (
        <View style={styles.container}>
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
    },
    itemsContainer: {
        padding: xmCarUIEle(32),
        backgroundColor: '#FFFFFF',
        borderRadius: xmCarUIEle(16)
    }
})

export default RankGroup
