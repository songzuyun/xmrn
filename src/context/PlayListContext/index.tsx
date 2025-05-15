import React, { createContext, useContext, useState, ReactNode, useMemo } from 'react'

export interface PlayItem {
  mediaId: string
  title: string
  orderNum: string
  duration: string
}

export interface PlayListContextType {
  playList: PlayItem[] | null
}

interface PlayListContextValue {
  playListData: PlayListContextType
  setPlayListData: React.Dispatch<React.SetStateAction<PlayListContextType>>
}

// 内部Context，用于Provider组件内部传递数据
const PlayListInternalContext = createContext<PlayListContextValue | undefined>(undefined)

// 导出的默认Context仍然是简单的播放列表对象Context，保持向后兼容
const PlayListContext = createContext<PlayListContextType>({
  playList: null,
})

// Provider组件
export const PlayListProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [playListData, setPlayListData] = useState<PlayListContextType>({
    playList: null,
  })

  const value = useMemo(() => ({ playListData, setPlayListData }), [playListData])

  return (
    <PlayListInternalContext.Provider value={value}>
      <PlayListContext.Provider value={playListData}>
        {children}
      </PlayListContext.Provider>
    </PlayListInternalContext.Provider>
  )
}

// Hook，用于访问和更新播放列表
export const usePlayListUpdate = (): [PlayListContextType, React.Dispatch<React.SetStateAction<PlayListContextType>>] => {
  const context = useContext(PlayListInternalContext)
  if (!context) {
    throw new Error('usePlayListUpdate must be used within a PlayListProvider')
  }
  return [context.playListData, context.setPlayListData]
}

export default PlayListContext 
