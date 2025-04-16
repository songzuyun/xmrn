import React, { useContext } from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { GlobalStyleContext } from '../../context/GlobalStyleContext';

// 自定义文本组件，应用全局字体样式
const GlobalText: React.FC<TextProps> = (props) => {
  const { textStyle } = useContext(GlobalStyleContext);
  const { style, ...restProps } = props;

  // 合并全局样式和组件自身的样式
  const combinedStyle = [textStyle, style];

  return <Text style={combinedStyle} {...restProps} />;
};

export default GlobalText; 