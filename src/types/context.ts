//---------------- 上下文定义 ----------------

/**
 * 内容类型枚举
 */
export enum ItemType {
    Album = 'album',
    Track = 'track',
    Fragment = 'fragment',
    DailyNews = 'dailyNews'
}

/**
 * 播放器状态枚举
 */
export enum PlayerStatus {
    Idle = 'Idle',
    Paused = 'Paused',
    Playing = 'Playing',
    Bufferring = 'Bufferring',
    Stopped = 'Stopped',
    Finished = 'Finished'
}

/**
 * 播放命令类型枚举
 */
export enum PlayCommandType {
    Local = 'Local',
    Server = 'Server'
}

/**
 * 外设连接状态枚举
 */
export enum PeriphStatus {
    Connected = 'Connected',
    Disconnected = 'Disconnected'
}

/**
 * 输出模式枚举
 */
export enum OutputMode {
    Audio = 'audio',
    Text = 'text'
}

/**
 * 性别枚举
 */
export enum Gender {
    Male = 'male',
    Female = 'female'
}

/**
 * 显示列表项接口
 */
export interface DisplayItem {
    itemType: ItemType;
    id: string;
    title: string;
    albumId?: string;     // itemType为track或fragment时需要
    albumTitle?: string;  // itemType为track或fragment时需要
    trackId?: string;     // itemType为album时需要
    trackTitle?: string;  // itemType为album时需要
}

/**
 * 播放器配置接口
 */
export interface PlayerConfig {
    status: PlayerStatus;
    albumId: string;
    id: string;
    itemType: Exclude<ItemType, ItemType.Album>;  // 播放器不支持album类型
    playCommandType: PlayCommandType;
}

/**
 * 外设信息接口
 */
export interface Peripheral {
    name: string;
    sn: string;
    status: PeriphStatus;
    type: string;
    version: string;
}

/**
 * 内容过滤配置接口
 */
export interface ContentConfig {
    paidFilter: boolean;
}

/**
 * 应用参数接口
 */
export interface AppParams {
    content?: ContentConfig;
    displayList?: DisplayItem[];
    player?: PlayerConfig;
    outputMode?: OutputMode;
}

/**
 * 应用配置接口
 */
export interface AppConfig {
    package: string;
    page: string;
    params: AppParams;
}

/**
 * Context顶层接口
 */
export interface Context {
    app: AppConfig;
}

// 创建默认的上下文
export const createContext = (): Context => {
    return {
        app: {
            package: 'com.ximalaya.iox',
            page: '',
            params: {
                outputMode: OutputMode.Audio
            },
        },
    };
};


