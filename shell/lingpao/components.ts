/**
 * lingpao渠道组件映射注册
 */
import { ComponentType } from 'react';
import { ComponentMapPlayerPage } from '../../src/components';

// 渠道名称
// export const CHANNEL_NAME = 'lingpao';

// 组件映射表
export const registerComponents = (): Record<string, Record<string, ComponentType<any>>> => {
  const componentMap: Record<string, Record<string, ComponentType<any>>> = {};
  
  // 注册PlayerPage组件
  componentMap[ComponentMapPlayerPage] = {
    'lingpao': require('./screens/PlayerPage/index').default
  };
  
  // 可以继续添加其他组件...
  
  return componentMap;
}; 