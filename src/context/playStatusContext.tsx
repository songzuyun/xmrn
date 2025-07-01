import React, { createContext, useContext, useState, ReactNode, useMemo } from 'react'

/**
 * 播放状态枚举
 */
export enum PlaybackState {
  /**
   * 初始状态，表示没有媒体被添加或播放器已重置
   */
  STATE_NONE = 0,

  /**
   * 停止状态
   */
  STATE_STOPPED = 1,

  /**
   * 暂停状态
   */
  STATE_PAUSED = 2,

  /**
   * 播放状态
   */
  STATE_PLAYING = 3,

  /**
   * 快进状态
   */
  STATE_FAST_FORWARDING = 4,

  /**
   * 快退状态
   */
  STATE_REWINDING = 5,

  /**
   * 缓冲状态，缓冲完成后将开始播放
   */
  STATE_BUFFERING = 6,

  /**
   * 错误状态
   */
  STATE_ERROR = 7,

  /**
   * 连接中状态，正在连接到播放路由
   */
  STATE_CONNECTING = 8,

  /**
   * 跳转到上一首状态
   */
  STATE_SKIPPING_TO_PREVIOUS = 9,

  /**
   * 跳转到下一首状态
   */
  STATE_SKIPPING_TO_NEXT = 10,

  /**
   * 跳转到指定队列项目状态
   */
  STATE_SKIPPING_TO_QUEUE_ITEM = 11
}

export interface PlayStatusMediaInfo {
  title: string
  kind: string
  cover: string
  album_id: string | null
  play_source: string
  track_id: string
  card_id: string | null
  radio_id: string | null
  ai_title: string | null
  normal_radio_id: string | null
}

export interface PlayStatusContextType {
  isPlaying: boolean
  state: PlaybackState
  mediaId: string
  mediaInfo: PlayStatusMediaInfo | null
}

interface PlayStatusContextValue {
  playStatus: PlayStatusContextType
  setPlayStatus: React.Dispatch<React.SetStateAction<PlayStatusContextType>>
}

// 内部Context，用于Provider组件内部传递数据
const PlayStatusInternalContext = createContext<PlayStatusContextValue | undefined>(undefined)

// 导出的默认Context仍然是简单的播放状态对象Context，保持向后兼容
const PlayStatusContext = createContext<PlayStatusContextType>({
  isPlaying: false,
  state: PlaybackState.STATE_NONE,
  mediaId: '',
  mediaInfo: null,
})

// Provider组件
export const PlayStatusProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [playStatus, setPlayStatus] = useState<PlayStatusContextType>({
    isPlaying: false,
    state: PlaybackState.STATE_NONE,
    mediaId: '',
    mediaInfo: null,
  })

  const value = useMemo(() => ({ playStatus, setPlayStatus }), [playStatus])

  return (
    <PlayStatusInternalContext.Provider value={value}>
      <PlayStatusContext.Provider value={playStatus}>
        {children}
      </PlayStatusContext.Provider>
    </PlayStatusInternalContext.Provider>
  )
}

// Hook，用于访问和更新播放状态
export const usePlayStatusUpdate = (): [PlayStatusContextType, React.Dispatch<React.SetStateAction<PlayStatusContextType>>] => {
  const context = useContext(PlayStatusInternalContext)
  if (!context) {
    throw new Error('usePlayStatusUpdate must be used within a PlayStatusProvider')
  }
  return [context.playStatus, context.setPlayStatus]
}

export default PlayStatusContext 