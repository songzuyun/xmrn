import NativeRNAudioPlayer from '../specs/NativeRNAudioPlayer'

export function playTrack(trackId: number, albumId: number, playSource: string | null) {
    NativeRNAudioPlayer.playWithTrack(String(trackId), String(albumId) , playSource)
}

export function navigateToPlayPage(navigation: any, albumId: number) {
    navigation.navigate('PlayPage', { albumId })
} 