import React, { createContext, useContext, useEffect, useState } from 'react';
import { NativeEventEmitter, NativeModules } from 'react-native';
import NativeMediaCallBack from '../specs/NativeMediaCallBack';

// 定义Bundle接口，用于存储额外的自定义数据
interface AlbumBundle {
    [key: string]: any;
}

// 定义媒体元数据接口，对应Android MediaMetadata标准键值
interface MediaMetadata {
    // android.media.metadata.MEDIA_ID
    media_id: string;
    // android.media.metadata.TITLE   歌曲标题
    title: string;
    // android.media.metadata.ARTIST  歌手
    artist: string;
    // android.media.metadata.ART_URI  封面
    art_uri: string;
    // android.media.metadata.DURATION (in ms)
    duration: number;
    // 额外的自定义数据
    album_bundle: AlbumBundle;
}

// 定义上下文接口
interface MediaMetadataContextType {
    metadata: MediaMetadata;
    error: string | null;
}

// 创建默认值
const default_metadata: MediaMetadata = {
    media_id: '',
    title: '',
    artist: '',
    art_uri: '',
    duration: -1, // 负值表示未知时长
    album_bundle: {} // 默认为空对象
};

// 创建上下文
const MediaMetadataContext = createContext<MediaMetadataContextType>({
    metadata: default_metadata,
    error: null
});

// 创建Provider组件
export const MediaMetadataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // 状态管理
    const [metadata, set_metadata] = useState<MediaMetadata>(default_metadata);
    const [error, set_error] = useState<string | null>(null);

    useEffect(() => {
        let metadata_subscription: any = null;

        try {
            // 初始化Native事件监听
            const event_emitter = new NativeEventEmitter(NativeMediaCallBack);
        
            if (event_emitter) {
                NativeMediaCallBack.initModule();
                // 订阅元数据更新事件
                metadata_subscription = event_emitter.addListener(
                    'onMediaInfoChanged',
                    (new_metadata: MediaMetadata) => {
                        try {
                            if (!new_metadata) {
                                console.warn('Received null metadata');
                                return;
                            }

                            set_metadata(prev_metadata => ({
                                ...prev_metadata,
                                ...new_metadata,
                                // 确保bundle字段的合并
                                album_bundle: {
                                    ...prev_metadata.album_bundle,
                                    ...(new_metadata.album_bundle || {})
                                }
                            }));
                        } catch (err) {
                            console.error('Error updating metadata:', err);
                            set_error('Failed to update metadata: ' + err);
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
            if (metadata_subscription) {
                try {
                    metadata_subscription.remove();
                } catch (err) {
                    console.error('Error removing subscription:', err);
                }
            }
        };
    }, []);

    return (
        <MediaMetadataContext.Provider
            value={{
                metadata,
                error
            }}>
            {children}
        </MediaMetadataContext.Provider>
    );
};

// 创建自定义Hook便于使用
export const useMediaMetadata = () => {
    const context = useContext(MediaMetadataContext);
    if (!context) {
        throw new Error('useMediaMetadata must be used within a MediaMetadataProvider');
    }
    return context;
};

export default MediaMetadataContext;
