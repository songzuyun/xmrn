import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { NativeEventEmitter } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { navigationRef } from '../utils/navigationService';
import NativePage from '../specs/NativePage';
import { EntryPlayPageFrom } from '../utils/traceUtil';

export interface OnJumpToPageChangedData {
  page: number;
  params?: Record<string, any>;
}

interface OnJumpToPageChangedContextType {
  data: OnJumpToPageChangedData | null;
  updateData: (data: OnJumpToPageChangedData) => void;
}

const defaultValue: OnJumpToPageChangedContextType = {
  data: null,
  updateData: () => {},
};

const OnJumpToPageChangedContext = createContext<OnJumpToPageChangedContextType>(defaultValue);

interface OnJumpToPageChangedProviderProps {
  children: ReactNode;
}

export const OnJumpToPageChangedProvider: React.FC<OnJumpToPageChangedProviderProps> = ({ children }) => {
  const [data, setData] = useState<OnJumpToPageChangedData | null>(null);

  const updateData = (newData: OnJumpToPageChangedData) => {
    console.log('OnJumpToPageChangedProvider updateData', newData);
    setData(newData);
  };

  useEffect(() => {
    const eventEmitter = new NativeEventEmitter();
    const subscription = eventEmitter.addListener(
      'onJumpToPageChanged',
      (event: OnJumpToPageChangedData) => {
        updateData(event);
        // 跳转逻辑
        console.log('onJumpToPageChanged', event);
        const pageIndexToRoute: Record<number, string> = {
          0: 'HomePage',
          1: 'PlayPage',
          2: 'SearchPage',
          3: 'AIChannelPlayerPage',
          4: 'AlbumDetailPage'
          // 如有更多页面，继续补充
        };
        const routeName = pageIndexToRoute[event.page];
        console.log('routeName', routeName);
        console.log('navigationRef.current', navigationRef.current);
        console.log('event.params', event.params);
        console.log('完整导航参数:', {
            routeName,
            params: event.params,
            page: event.page,
            fullEvent: event
        });
        if (event.page === 1 && (event.params === null || event.params === undefined)) {
          event.params = {from: EntryPlayPageFrom.PLAY_BAR}
        }
        if (routeName && navigationRef.current) {
          navigationRef.current.navigate(routeName, event.params || undefined);
        }
      }
    );
    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <OnJumpToPageChangedContext.Provider value={{ data, updateData }}>
      {children}
    </OnJumpToPageChangedContext.Provider>
  );
};

export const useOnJumpToPageChanged = () => {
  const context = useContext(OnJumpToPageChangedContext);
  console.log('useOnJumpToPageChanged context', context);
  if (context === undefined) {
    throw new Error('useOnJumpToPageChanged must be used within a OnJumpToPageChangedProvider');
  }
  return context;
};

export default OnJumpToPageChangedContext; 