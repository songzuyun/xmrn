import React, { createContext, useState, useContext, ReactNode } from 'react';


// 渠道配置接口
interface ChannelConfig {
  available: string[];
}

// 渠道配置
const CHANNEL_CONFIG: ChannelConfig = {
  available: ['default', 'lingpao']
};

// 渠道上下文类型
interface ChannelContextType {
  channel: string;
  setChannel: (newChannel: string) => Promise<boolean>;
  availableChannels: string[];
}

// 创建渠道上下文
export const ChannelContext = createContext<ChannelContextType>({
  channel: 'default',
  setChannel: async () => false,
  availableChannels: CHANNEL_CONFIG.available
});

// 使用钩子
export const useChannel = (): ChannelContextType => useContext(ChannelContext);

// 渠道提供者组件属性类型
interface ChannelProviderProps {
  children: ReactNode;
}

// 渠道提供者组件
export const ChannelProvider: React.FC<ChannelProviderProps> = ({ children }) => {
  // 使用内存状态而非持久化存储
  const [channel, setChannelState] = useState<string>('default');

  // 设置渠道 - 仅在内存中更新
  const setChannel = async (newChannel: string): Promise<boolean> => {
    console.log('setChannel', newChannel);
    if (!CHANNEL_CONFIG.available.includes(newChannel)) {
      console.warn(`不支持的渠道: ${newChannel}`);
      return false;
    }

    try {
      console.log(`切换到渠道: ${newChannel}`);
      setChannelState(newChannel);
      return true;
    } catch (e) {
      console.error('设置渠道失败', e);
      return false;
    }
  };
  
  return (
    <ChannelContext.Provider 
      value={{ 
        channel, 
        setChannel,
        availableChannels: CHANNEL_CONFIG.available
      }}
    >
      {children}
    </ChannelContext.Provider>
  );
}; 