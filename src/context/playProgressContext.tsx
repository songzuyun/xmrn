import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { NativeEventEmitter, NativeModules } from 'react-native';

export interface PlayProgressContextType {
  currentTime: number;
  duration: number;
}

const defaultValue: PlayProgressContextType = {
  currentTime: 0,
  duration: 0,
};

const PlayProgressContext = createContext<PlayProgressContextType>(defaultValue);

interface PlayProgressProviderProps {
  children: ReactNode;
}

export const PlayProgressProvider: React.FC<PlayProgressProviderProps> = ({ children }) => {
  const [progress, setProgress] = useState<PlayProgressContextType>(defaultValue);
  
  useEffect(() => {
    const eventEmitter = new NativeEventEmitter(NativeModules.PlaybackManager);
    
    const timeUpdateSubscription = eventEmitter.addListener(
      'onPlaybackTimeUpdate',
      (event: { currentTime: number; duration: number }) => {
        setProgress({
          currentTime: event.currentTime,
          duration: event.duration,
        });
      }
    );

    return () => {
      timeUpdateSubscription.remove();
    };
  }, []);

  return (
    <PlayProgressContext.Provider value={progress}>
      {children}
    </PlayProgressContext.Provider>
  );
};

export const usePlayProgress = () => {
  const context = useContext(PlayProgressContext);
  if (context === undefined) {
    throw new Error('usePlayProgress must be used within a PlayProgressProvider');
  }
  return context;
};

export default PlayProgressContext; 