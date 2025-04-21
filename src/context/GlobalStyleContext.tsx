import React, { createContext, ReactNode } from 'react';
import { StyleSheet, TextStyle } from 'react-native';

// 默认的文本样式
export const defaultTextStyle: TextStyle = {
  // fontFamily: 'source_hans_medium',  当前字库有问题，不上下居中
};

// 创建样式上下文
export const GlobalStyleContext = createContext({
  textStyle: defaultTextStyle
});

// 样式提供者组件
interface GlobalStyleProviderProps {
  children: ReactNode;
}

export const GlobalStyleProvider: React.FC<GlobalStyleProviderProps> = ({ children }) => {
  return (
    <GlobalStyleContext.Provider value={{ textStyle: defaultTextStyle }}>
      {children}
    </GlobalStyleContext.Provider>
  );
};

export default GlobalStyleProvider; 