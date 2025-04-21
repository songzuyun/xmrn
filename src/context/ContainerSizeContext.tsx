import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getContainerWidth, getContainerHeight } from '../utils/containerSize';
// import { useWindowDimensions } from "react-native";
import { GlobalEventEmitter } from '@xmly/rn-sdk';

interface ContainerSizeContextType {
  containerWidth: number;
  containerHeight: number;
  isLoading: boolean;
}

const defaultValue: ContainerSizeContextType = {
  containerWidth: 0,
  containerHeight: 0,
  isLoading: true,
};

const ContainerSizeContext = createContext<ContainerSizeContextType>(defaultValue);

export const useContainerSize = () => useContext(ContainerSizeContext);

interface ContainerSizeProviderProps {
  children: ReactNode;
}

export const ContainerSizeProvider = ({ children }: ContainerSizeProviderProps) => {
  const [containerSize, setContainerSize] = useState<ContainerSizeContextType>(defaultValue);

  useEffect(() => {
    const initContainerSize = async () => {
      try {
        const width = await getContainerWidth();
        const height = await getContainerHeight();
        
        setContainerSize({
          containerWidth: width,
          containerHeight: height,
          isLoading: false,
        });
      } catch (error) {
        console.error('初始化容器尺寸失败', error);
        setContainerSize((prev) => ({ ...prev, isLoading: false }));
      }
    };

    initContainerSize();
  }, []);



  useEffect(() => {
    // 监听播放列表弹窗事件
    GlobalEventEmitter.addListener('MultiWindowModeChanged', (isInMultiWindowMode: boolean) => {
     console.log('MultiWindowModeChanged', isInMultiWindowMode)
     // const window = useWindowDimensions();
     // const { width, height } = window;
     setContainerSize({
       containerWidth: isInMultiWindowMode? 520 : 1400,
       containerHeight: 700,
       isLoading: false,
     });
 })

 return () => {
  GlobalEventEmitter.removeAllListeners('MultiWindowModeChanged')
 }
}, [])


  return (
    <ContainerSizeContext.Provider value={containerSize}>
      {children}
    </ContainerSizeContext.Provider>
  );
}; 