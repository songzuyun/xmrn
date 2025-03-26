import React from 'react'

export interface PlayStatusMediaInfo {
  title: string
  kind: string
  cover: string
  album_id: string | null
  play_source: string
  track_id: string
  card_id: string | null
}

export interface PlayStatusContextType {
  isPlaying: boolean
  mediaId: string
  mediaInfo: PlayStatusMediaInfo | null
}

const PlayStatusContext = React.createContext<PlayStatusContextType>({
  isPlaying: false,
  mediaId: '',
  mediaInfo: null,
})

export default PlayStatusContext 