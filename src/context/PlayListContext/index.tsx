import React from 'react'

export interface PlayItem {
  mediaId: string
  title: string
  orderNum: string
  duration: string
}

export interface PlayListContextType {
  playList: PlayItem[] | null
}

const PlayListContext = React.createContext<PlayListContextType>({
  playList: null,
})

export default PlayListContext 
