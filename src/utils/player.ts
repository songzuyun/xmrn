import { NativeModules } from 'react-native'

export function playTrack(trackId: number, albumId: number, playSource: string | null) {
    NativeModules.RNAudioPlayer.playWithTrack(trackId, albumId, playSource)
}

export function navigateToPlayPage(navigation: any, albumId: number, from?: string) {
    navigation.navigate('PlayPage', { albumId, from })
} 

export function playRadio(navigation: any,radioId: number) {
    const mediaId = "radio?radio_id=" + radioId
        NativeModules.RNAudioPlayer.playWithMediaId(mediaId)
        navigation.navigate('PlayPage',{radioId: radioId.toString()})
}