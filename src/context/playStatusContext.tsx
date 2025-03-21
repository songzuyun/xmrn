import React from 'react'

export interface PlayStatusContextType {
  isPlaying: boolean
  mediaId: string
}

const PlayStatusContext = React.createContext<PlayStatusContextType>({
  isPlaying: false,
  mediaId: '',
})

export default PlayStatusContext 