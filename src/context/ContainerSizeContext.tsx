import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getContainerWidth, getContainerHeight, getLayoutOrientation } from '../utils/containerSize';
// import { useWindowDimensions } from "react-native";
import { GlobalEventEmitter } from '@xmly/rn-sdk';
import {NativeModules} from "react-native";
import NativeLog from '../specs/NativeLog';

interface ContainerSizeContextType {
  layoutOrientation: number;
  containerWidth: number;
  containerHeight: number;
  isLoading: boolean;
}

const defaultValue: ContainerSizeContextType = {
  layoutOrientation: 2,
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
  //RN 初始化时获取容器尺寸
  useEffect(() => {
    const initContainerSize = async () => {
      try {
        const width = await getContainerWidth();
        const height = await getContainerHeight();
        const orientation = await getLayoutOrientation();

        setContainerSize({
          layoutOrientation: orientation,
          containerWidth: width,
          containerHeight: height,
          isLoading: false,
        });

        console.error('初始化容器尺寸失败', `width=${width}, height=${height}, orientation=${orientation}`);
        NativeLog.e("AndroidAutoSize", `width=${width}, height=${height}, orientation=${orientation}`);
      } catch (error) {
        console.error('初始化容器尺寸失败', error);
        setContainerSize((prev) => ({ ...prev, isLoading: false }));
      }
    };

    initContainerSize();
  }, []);



  //Native变更主动通知RN更新容器尺寸
  const handleLayoutSizeChange = async (containerSize: ContainerSizeContextType): Promise<void> => {
    try {
      console.log('🎨🎨🎨 布局大小或方向更新', containerSize)
      NativeLog.e("AndroidAutoSize", `containerSize=${containerSize.containerWidth}`);

      const width = await getContainerWidth();
      const height = await getContainerHeight();
      const orientation = await getLayoutOrientation();

      NativeLog.e("AndroidAutoSize", `width=${width}, height=${height}, orientation=${orientation}`);

      setContainerSize({
        layoutOrientation: orientation,
        containerWidth: width,
        containerHeight: height,
        isLoading: false,
      });
    } catch (error) {
      console.error('更新容器尺寸失败', error);
      NativeLog.e("AndroidAutoSize", `更新容器尺寸失败: ${error}`);
      setContainerSize((prev) => ({ ...prev, isLoading: false }));
    }
  }

  // 监听布局大小变化（屏幕旋转、切换分屏）
  useEffect(() => {
    const layoutSizeChangedListener = GlobalEventEmitter.addListener(
      'CONFIG_LAYOUT_SIZE_CHANGED',
      handleLayoutSizeChange,
    )
    return () => {
      layoutSizeChangedListener.remove()
    }
  }, [])


  return (
    <ContainerSizeContext.Provider value={containerSize}>
      {children}
    </ContainerSizeContext.Provider>
  );
};
