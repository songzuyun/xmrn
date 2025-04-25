import React, { createContext, useState, useContext, useRef, MutableRefObject } from 'react';

interface PlayListLocateContextType {
  isListReady: boolean;
  setIsListReady: (ready: boolean) => void;
  isCurrentItemVisible: boolean | null;
  setIsCurrentItemVisible: (visible: boolean | null) => void;
  hasScrolledToCurrentItem: MutableRefObject<boolean>;
  isPositioning: MutableRefObject<boolean>;
  scrollToCurrentItem: () => void;
}

export const PlayListLocateContext = createContext<PlayListLocateContextType | null>(null);

export const usePlayListLocate = () => {
  const context = useContext(PlayListLocateContext);
  if (!context) {
    throw new Error('usePlayListLocate must be used within a PlayListLocateProvider');
  }
  return context;
};

export const PlayListLocateProvider: React.FC<{
  children: React.ReactNode;
  scrollToCurrentItem: () => void;
}> = ({ children, scrollToCurrentItem }) => {
  const [isListReady, setIsListReady] = useState(false);
  const [isCurrentItemVisible, setIsCurrentItemVisible] = useState<boolean | null>(null);
  const hasScrolledToCurrentItem = useRef<boolean>(false);
  const isPositioning = useRef<boolean>(false);

  return (
    <PlayListLocateContext.Provider
      value={{
        isListReady,
        setIsListReady,
        isCurrentItemVisible,
        setIsCurrentItemVisible,
        hasScrolledToCurrentItem,
        isPositioning,
        scrollToCurrentItem,
      }}
    >
      {children}
    </PlayListLocateContext.Provider>
  );
}; 