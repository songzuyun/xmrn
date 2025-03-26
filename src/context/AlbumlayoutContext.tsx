import React, { createContext, useState, useContext, useEffect } from 'react';
import { getContainerWidth } from '../utils/containerSize';
import { getItemsPerRow, ListType } from '../utils/layoutUtils';
import { xmCarUIHSpace, xmCarUIPic } from '../utils/bigScreen';
import { Dimensions } from 'react-native';

type LayoutContextType = {
  albumCount: number;
  albumItemWidth: number;
};

const defaultValue: LayoutContextType = {
  albumCount: 0,
  albumItemWidth: 0,
};

export const LayoutContext = createContext<LayoutContextType>(defaultValue);

export const AlbumLayoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [count, setCount] = useState(0);
  const [itemWidth, setItemWidth] = useState(0);

  const initLayout = async () => {
    try {
      const width = await getContainerWidth();
      const calculatedCount = getItemsPerRow(width, ListType.Album_Card);

      // 计算每个项目的宽度
      const totalMargin = xmCarUIHSpace(32) * (calculatedCount - 1); // 间距总宽度
      const containerInnerWidth = width - xmCarUIHSpace(52) * 2; // 容器内部宽度
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / calculatedCount;

      setCount(calculatedCount);
      setItemWidth(calculatedItemWidth);
    } catch (error) {
      console.error('获取布局信息失败', error);
    }
  };

  useEffect(() => {
    initLayout();
  });

  return (
    <LayoutContext.Provider value={{ albumCount: count, albumItemWidth: itemWidth }}>
      {children}
    </LayoutContext.Provider>
  );
};

// 创建一个自定义 Hook 以便更容易使用
export const useAlbumLayout = () => {
  const context = useContext(LayoutContext);
  if (context === undefined) {
    throw new Error('useLayout must be used within a LayoutProvider');
  }
  return context;
}; 