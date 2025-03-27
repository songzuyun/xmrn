import React, { createContext, useState, useContext, useEffect } from 'react';
import { getContainerWidth } from '../utils/containerSize';
import { getItemsPerRow, ListType } from '../utils/layoutUtils';
import { xmCarUIHSpace, xmCarUIPic } from '../utils/bigScreen';
import { Dimensions } from 'react-native';

type LayoutContextType = {
  albumCount: number;
  albumItemWidth: number;
  albumItemMargin: number;
};

const defaultValue: LayoutContextType = {
  albumCount: 0,
  albumItemWidth: 0,
  albumItemMargin: xmCarUIHSpace(32),
};

export const LayoutContext = createContext<LayoutContextType>(defaultValue);

export const AlbumLayoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [count, setCount] = useState(0);
  const [itemWidth, setItemWidth] = useState(0);
  const [itemMargin, setItemMargin] = useState(xmCarUIHSpace(32));

  const initLayout = async () => {
    try {
      const width = await getContainerWidth();
      const calculatedCount = getItemsPerRow(width, ListType.Album_Card);

      // 计算每个项目的宽度
      const totalMargin = xmCarUIHSpace(32) * (calculatedCount - 1); // 间距总宽度
      const containerInnerWidth = width - xmCarUIHSpace(52) * 2; // 容器内部宽度
      let calculatedItemWidth = (containerInnerWidth - totalMargin) / calculatedCount;
      let margin = xmCarUIHSpace(32);

      if (calculatedCount == 9 && calculatedItemWidth >= xmCarUIHSpace(320)) {
        calculatedItemWidth = xmCarUIHSpace(320);
        margin = (containerInnerWidth - calculatedItemWidth * calculatedCount) / (calculatedCount - 1);
      }

      setCount(calculatedCount);
      setItemWidth(calculatedItemWidth);
      setItemMargin(margin);
    } catch (error) {
      console.error('获取布局信息失败', error);
    }
  };

  useEffect(() => {
    initLayout();
  });

  return (
    <LayoutContext.Provider value={{ albumCount: count, albumItemWidth: itemWidth, albumItemMargin: itemMargin }}>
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