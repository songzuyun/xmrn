import React, { useState, useEffect, useRef } from 'react';
import { NativeModules, Text, TextProps, StyleProp, TextStyle } from 'react-native';

const { IconFontModule } = NativeModules;

interface IconFontProps extends TextProps {
  iconName: string;
  style?: StyleProp<TextStyle>;
}

/**
 * 图标字体组件
 * 封装了字体图标的显示逻辑
 * 会继承父组件的文字颜色，或通过style中的color属性指定颜色
 */
const IconFont: React.FC<IconFontProps> = ({ iconName, style, ...props }) => {
  const [fontFamily, setFontFamily] = useState<string>('');
  const [iconCode, setIconCode] = useState<string>('');
  const [error, setError] = useState<boolean>(false);
  // 添加isMounted引用，防止组件卸载后更新状态
  const isMounted = useRef(true);
  
  // 将HTML实体编码转换为Unicode字符
  const convertHtmlEntityToUnicode = (htmlEntity: string) => {
    // 检查是否是HTML实体格式 &#xXXXX;
    if (typeof htmlEntity === 'string' && htmlEntity.startsWith('&#x') && htmlEntity.endsWith(';')) {
      try {
        // 提取十六进制部分
        const hex = htmlEntity.substring(3, htmlEntity.length - 1);
        // 转换为数字，再转为字符
        const codePoint = parseInt(hex, 16);
        return String.fromCodePoint(codePoint);
      } catch (error) {
        console.error('IconFont转换错误:', error);
        return '';
      }
    }
    return htmlEntity; // 如果不是预期格式或转换失败，原样返回
  };

  // 确保图标代码是字符串
  const ensureString = (value: any): string => {
    // console.log('ensureString = ', typeof value)
    if (value === null || value === undefined) {
      return '';
    }
    
    // 如果是对象但有toString方法
    if (typeof value === 'object') {
      // 检查是否有特定的键 (_x, _y, _z, _A)
      if (value._x !== undefined) {
        // console.log('IconFont: 收到对象而非字符串', value);
        return ''; // 返回空字符串，避免渲染错误
      }
      
      // 尝试使用toString
      try {
        return String(value);
      } catch (e) {
        console.error('IconFont: 对象转字符串失败', e);
        return '';
      }
    }
    
    return String(value);
  };

  useEffect(() => {
    // 初始化组件挂载状态
    isMounted.current = true;
    
    // 获取字体名称
    const loadFontFamily = async () => {
      try {
        const family = await IconFontModule.getFontFamily();
        // 在更新状态前检查组件是否仍然挂载
        if (isMounted.current) {
          setFontFamily(family);
        }
        // console.log('fontFamily = ', family);
      } catch (error) {
        console.error('IconFont: 获取字体名称失败:', error);
        if (isMounted.current) {
          setError(true);
        }
      }
    };

    // 获取图标代码
    const loadIconCode = async () => {
      try {
        const rawIconCode = await IconFontModule.getIconCode(iconName);
        const iconCodeStr = ensureString(rawIconCode);
        const unicodeIcon = convertHtmlEntityToUnicode(iconCodeStr);
        // 在更新状态前检查组件是否仍然挂载
        if (isMounted.current) {
          setIconCode(unicodeIcon);
        }
        // console.log('iconCode = ', unicodeIcon);
      } catch (error) {
        console.error(`IconFont: 获取图标代码"${iconName}"失败:`, error);
        if (isMounted.current) {
          setError(true);
        }
      }
    };

    loadFontFamily();
    loadIconCode();
    
    // 清理函数，组件卸载时更新挂载状态
    return () => {
      isMounted.current = false;
    };
  }, [iconName]); // 当iconName变化时重新加载

  if (error) {
    console.error('IconFont加载错误');
    return <Text style={style} {...props}>⚠️</Text>;
  }

  if (!fontFamily || !iconCode) {
    // 加载中不显示任何内容或者显示占位符
    return <Text style={style} {...props}></Text>;
  }
  
  // console.log(`IconFont: 使用字体[${fontFamily}], 图标[${iconName}]对应代码[${iconCode}]`);
  
  if (!iconCode) {
    console.warn(`IconFont: 图标"${iconName}"未找到有效编码`);
  }
  
  return (
    <Text 
      style={[{ fontFamily }, style]} 
      {...props}
    >
      {iconCode}
    </Text>
  );
};

export default IconFont; 