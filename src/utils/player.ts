import NativeRNAudioPlayer from '../specs/NativeRNAudioPlayer'

export function playTrack(trackId: number, albumId: number, playSource: string | null) {
    NativeRNAudioPlayer.playWithTrack(String(trackId), String(albumId), playSource)
}

export function navigateToPlayPage(navigation: any, albumId: number, from?: string) {
    // navigation.navigate('PlayPage', { albumId, from })
    navigation.navigate('AlbumDetailPage', {
        title: '',
        albumId: albumId
    })
}

export function playRadio(navigation: any, radioId: number) {
    const mediaId = "radio?radio_id=" + radioId
    NativeRNAudioPlayer.playWithMediaId(mediaId)
    navigation.navigate('PlayPage', { radioId: radioId.toString() })
}