import { NativeModules } from 'react-native'

export function playTrack(trackId: number, albumId: number, playSource: string | null) {
    NativeModules.RNAudioPlayer.playWithTrack(trackId, albumId, playSource)
}

export function navigateToPlayPage(navigation: any, trackId: number) {
    navigation.navigate('PlayPage', { trackId })
} 