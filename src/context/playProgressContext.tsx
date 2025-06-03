import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { NativeEventEmitter } from 'react-native';
import NativeRNAudioPlayer from '../specs/NativeRNAudioPlayer';

export interface PlayProgressContextType {
  currentTime: number;
  duration: number;
  updateProgress: (currentTime: number, duration: number) => void;
}

const defaultValue: PlayProgressContextType = {
  currentTime: 0,
  duration: 0,
  updateProgress: () => {},
};

const PlayProgressContext = createContext<PlayProgressContextType>(defaultValue);

interface PlayProgressProviderProps {
  children: ReactNode;
}

export const PlayProgressProvider: React.FC<PlayProgressProviderProps> = ({ children }) => {
  const [progress, setProgress] = useState<PlayProgressContextType>(defaultValue);
  
  const updateProgress = (currentTime: number, duration: number) => {
    setProgress(prev => ({
      ...prev,
      currentTime,
      duration,
    }));
  };

  useEffect(() => {
    const eventEmitter = new NativeEventEmitter(NativeRNAudioPlayer);
    
    const timeUpdateSubscription = eventEmitter.addListener(
      'onPlaybackTimeUpdate',
      (event: { currentTime: number; duration: number }) => {
        updateProgress(event.currentTime, event.duration);
      }
    );

    return () => {
      timeUpdateSubscription.remove();
    };
  }, []);

  return (
    <PlayProgressContext.Provider value={{
      ...progress,
      updateProgress,
    }}>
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