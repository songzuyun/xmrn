import React, {useState} from 'react'

export interface TrackItem {
    mediaId: string
    playIndex: string
    title: string
    orderNum: string
    duration: string
    updateTime: string
    createTime: string
    playCount: string
    tagUrlList: string[]
}

export interface TrackListContextType {
    trackList: TrackItem[] | null
    setTrackList: (list: TrackItem[] | null) => void
}

const TrackListContext = React.createContext<TrackListContextType>({
    trackList: null,
    setTrackList: () => {
    },
})

export const TrackListProvider: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const [trackList, setTrackList] = useState<TrackItem[] | null>(null)

    return (
        <TrackListContext.Provider value={{trackList, setTrackList}}>
            {children}
        </TrackListContext.Provider>
    )
}

export default TrackListContext
