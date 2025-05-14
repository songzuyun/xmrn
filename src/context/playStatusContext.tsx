import React from 'react'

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
}

export interface PlayStatusContextType {
  isPlaying: boolean
  state: PlaybackState
  mediaId: string
  mediaInfo: PlayStatusMediaInfo | null
}

const PlayStatusContext = React.createContext<PlayStatusContextType>({
  isPlaying: false,
  state: PlaybackState.STATE_NONE,
  mediaId: '',
  mediaInfo: null,
})

export default PlayStatusContext 