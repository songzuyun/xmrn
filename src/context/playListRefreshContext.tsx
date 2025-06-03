import React, { createContext, useState, useEffect, useContext, ReactNode, useMemo } from 'react';
import { NativeEventEmitter } from 'react-native';
import NativeRNAudioPlayer from '../specs/NativeRNAudioPlayer';

// 内部Context类型，包含状态和更新函数
interface PlayListRefreshInternalContextType {
  hasPre: boolean;
  hasNext: boolean;
  updatePlayListState: (hasPre: boolean, hasNext: boolean) => void;
}

// 对外暴露的Context类型
export interface PlayListRefreshContextType {
  hasPre: boolean;
  hasNext: boolean;
  updatePlayListState: (hasPre: boolean, hasNext: boolean) => void;
}

// 创建内部Context和外部Context
const PlayListRefreshInternalContext = createContext<PlayListRefreshInternalContextType | undefined>(undefined);
const PlayListRefreshContext = createContext<PlayListRefreshContextType | undefined>(undefined);

interface PlayListRefreshProviderProps {
  children: ReactNode;
}

export const PlayListRefreshProvider: React.FC<PlayListRefreshProviderProps> = ({ children }) => {
  const [state, setState] = useState<{ hasPre: boolean; hasNext: boolean }>({
    hasPre: false,
    hasNext: false,
  });
  
  const updatePlayListState = (hasPre: boolean, hasNext: boolean) => {
    setState({
      hasPre,
      hasNext,
    });
  };

  // 使用useMemo来优化性能，避免不必要的重渲染
  const internalValue = useMemo(() => ({
    ...state,
    updatePlayListState,
  }), [state]);

  // 保持与外部Context相同的值结构
  const externalValue = useMemo(() => ({
    ...state,
    updatePlayListState,
  }), [state]);
  
  useEffect(() => {
    const eventEmitter = new NativeEventEmitter(NativeRNAudioPlayer as any);
    
    const playListChangeSubscription = eventEmitter.addListener(
      'onPlayListHasNextPreChanged',
      (event: { hasPre: boolean; hasNext: boolean }) => {
        console.log('【onPlayListHasNextPreChanged】', event.hasPre, event.hasNext);
        updatePlayListState(event.hasPre, event.hasNext);
      }
    );

    return () => {
      playListChangeSubscription.remove();
    };
  }, []);

  return (
    <PlayListRefreshInternalContext.Provider value={internalValue}>
      <PlayListRefreshContext.Provider value={externalValue}>
        {children}
      </PlayListRefreshContext.Provider>
    </PlayListRefreshInternalContext.Provider>
  );
};

export const usePlayListRefresh = () => {
  const context = useContext(PlayListRefreshContext);
  if (context === undefined) {
    throw new Error('usePlayListRefresh must be used within a PlayListRefreshProvider');
  }
  return context;
};

export default PlayListRefreshContext; 