import React, { createContext, useContext, useEffect, useState } from 'react';
import { NativeEventEmitter, NativeModules } from 'react-native';
import NativeMediaCallBack from '../specs/NativeMediaCallBack';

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

// 定义播放状态接口
interface PlaybackStatus {
    // 播放状态 (对应 PlaybackStateCompat.state)
    state: number;
    // 当前播放位置(毫秒)
    position: number;
    // 播放速度
    speed: number;
    // 是否有上一首
    has_previous: boolean;
    // 是否有下一首
    has_next: boolean;
    // 错误信息
    error: string | null;
}

// 定义上下文接口
interface MediaPlaybackStatusContextType {
    status: PlaybackStatus;
    error: string | null;
}

// 创建默认值
const default_status: PlaybackStatus = {
    state: 0, // PlaybackStateCompat.STATE_NONE
    position: 0,
    speed: 1,
    has_previous: false,
    has_next: false,
    error: null
};

// 创建上下文
const MediaPlaybackStatusContext = createContext<MediaPlaybackStatusContextType>({
    status: default_status,
    error: null
});

// 创建Provider组件
export const MediaPlaybackStatusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // 状态管理
    const [status, set_status] = useState<PlaybackStatus>(default_status);
    const [error, set_error] = useState<string | null>(null);

    useEffect(() => {
        let status_subscription: any = null;

        try {
            // 初始化Native事件监听
            const event_emitter = new NativeEventEmitter(NativeMediaCallBack);
        
            if (event_emitter) {
                // 订阅播放状态更新事件
                status_subscription = event_emitter.addListener(
                    'onPlayStatusChanged',
                    (new_status: PlaybackStatus) => {
                        try {
                            if (!new_status) {
                                console.warn('Received null playback status');
                                return;
                            }

                            set_status(prev_status => ({
                                ...prev_status,
                                ...new_status
                            }));
                        } catch (err) {
                            console.error('Error updating playback status:', err);
                            set_error('Failed to update playback status: ' + err);
                        }
                    }
                );
            } else {
                console.warn('MediaCallback is not available');
            }

        } catch (err) {
            console.error('Error in useEffect:', err);
            set_error('Failed to initialize: ' + err);
        }

        // 清理订阅
        return () => {
            if (status_subscription) {
                try {
                    status_subscription.remove();
                } catch (err) {
                    console.error('Error removing subscription:', err);
                }
            }
        };
    }, []);

    return (
        <MediaPlaybackStatusContext.Provider
            value={{
                status,
                error
            }}>
            {children}
        </MediaPlaybackStatusContext.Provider>
    );
};

// 创建自定义Hook便于使用
export const useMediaPlaybackStatus = () => {
    const context = useContext(MediaPlaybackStatusContext);
    if (!context) {
        throw new Error('useMediaPlaybackStatus must be used within a MediaPlaybackStatusProvider');
    }
    return context;
};

export default MediaPlaybackStatusContext; 