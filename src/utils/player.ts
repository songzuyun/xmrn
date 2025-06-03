import { NativeModules } from 'react-native'
import NativeRNAudioPlayer from '../specs/NativeRNAudioPlayer'
import { navigationRef } from './navigationService'
import { RootNavigationProps } from '../routes/type'

export function playTrack(trackId: number, albumId: number, playSource: string | null) {
    NativeRNAudioPlayer.playWithTrack(String(trackId), String(albumId) , playSource)
}

export function navigateToPlayPage(navigation: any, trackId: number) {
    navigation.navigate('PlayPage', { trackId })
}