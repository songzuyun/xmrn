import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { NativeEventEmitter } from 'react-native';
import NativeRNAudioPlayer from '../specs/NativeRNAudioPlayer';

export interface PlayerPageInfo {
  speed: number;
  isAsc: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
  isSubscribe: boolean;
  recordDesc: boolean;
  hasSoundEffect: boolean;
  isRandom: number;
  albumTitle: string;
  mediaId: string | undefined;
  albumMediaId: string | undefined;
  spatialdominantColor: string | undefined
}

export interface PlayerPageInfoContextType {
  pageInfo: PlayerPageInfo;
  updatePageInfo: (info: PlayerPageInfo) => void;
}

const defaultPageInfo: PlayerPageInfo = {
  speed: 1.0,
  isAsc: false,
  hasPrevious: false,
  hasNext: false,
  isSubscribe: false,
  recordDesc: false,
  hasSoundEffect: false,
  isRandom: 0,
  albumTitle: '',
  mediaId: undefined,
  albumMediaId: undefined,
  spatialdominantColor: undefined
};

const defaultValue: PlayerPageInfoContextType = {
  pageInfo: defaultPageInfo,
  updatePageInfo: () => {},
};

const PlayerPageInfoContext = createContext<PlayerPageInfoContextType>(defaultValue);

interface PlayerPageInfoProviderProps {
  children: ReactNode;
}

export const PlayerPageInfoProvider: React.FC<PlayerPageInfoProviderProps> = ({ children }) => {
  const [pageInfo, setPageInfo] = useState<PlayerPageInfo>(defaultPageInfo);
  
  const updatePageInfo = (info: PlayerPageInfo) => {
    setPageInfo(info);
  };

  useEffect(() => {
    const eventEmitter = new NativeEventEmitter(NativeRNAudioPlayer as any);
    
    const pageInfoSubscription = eventEmitter.addListener(  
      'onPlayPageInfoChanged',
      (event: PlayerPageInfo) => {
        updatePageInfo(event);
      }
    );

    return () => {
      pageInfoSubscription.remove();
    };
  }, []);

  return (
    <PlayerPageInfoContext.Provider value={{
      pageInfo,
      updatePageInfo,
    }}>
      {children}
    </PlayerPageInfoContext.Provider>
  );
};

export const usePlayerPageInfo = () => {
  const context = useContext(PlayerPageInfoContext);
  if (context === undefined) {
    throw new Error('usePlayerPageInfo must be used within a PlayerPageInfoProvider');
  }
  return context;
};

export default PlayerPageInfoContext; 