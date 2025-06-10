/**
 * 组件导出层 - 提供统一的组件导入入口，支持渠道替换
 */
import React, { ComponentType } from 'react';
import { useChannel } from '../context/ChannelContext';

// === 通用加载函数 ===
export const ComponentMapPlayerPage = 'PlayerPage'

/**
 * 静态组件映射 - 解决Metro不支持动态require的问题
 * 预先导入所有可能的组件，按路径存储在对象中
 * 注意：添加新组件时需要更新这里的映射
 */
const ComponentMap: Record<string, Record<string, ComponentType<any>>> = {
  // ===== 页面组件 =====
  ComponentMapPlayerPage : {
    // 默认组件
    '__default__': require('../screens/PlayerPage').default,
    // 各渠道组件会在运行时添加
  },
};

// 支持的渠道列表
// 添加新渠道时，只需在此数组中添加渠道名，并在下方的渠道组件导入映射中添加对应入口
const SUPPORTED_CHANNELS: string[] = [/*'lingpao'*/];

// 渠道组件导入映射 - 静态引用所有渠道的components
const CHANNEL_COMPONENTS_MAP: Record<string, any> = {
  'lingpao': require('../../shell/lingpao/components')
  // 添加新渠道时，在此处添加静态引用，例如:
  // 'newchannel': require('../../shell/newchannel/components')
};

// 初始化时尝试加载所有可能的渠道组件
// 这个函数只会在应用启动时执行一次
export const initChannelComponents = () => {
  try {
    // 动态加载各渠道注册的组件映射
    SUPPORTED_CHANNELS.forEach(channel => {
      try {
        // 从静态映射中获取渠道组件
        const channelComponents = CHANNEL_COMPONENTS_MAP[channel];
        console.log('channelComponents', channelComponents);
        console.log('channel', channel);
        if (!channelComponents) {
          console.error(`未找到 ${channel} 渠道组件映射`);
          return;
        }
        
        const componentMap = channelComponents.registerComponents();
        console.log('componentMap结构:', Object.keys(componentMap).map(key => ({
          path: key,
          components: Object.keys(componentMap[key])
        })));
        // 将渠道组件添加到主映射表中
        const keys = Object.keys(componentMap);
        console.log('keys', keys);
        keys.forEach(componentPath => {
          console.log('componentPath', componentPath);
          if (!ComponentMap[componentPath]) {
            ComponentMap[componentPath] = {};
          }
          console.log('componentMap[componentPath]包含属性:', Object.keys(componentMap[componentPath]));
          // 合并渠道组件到主映射表
          Object.assign(ComponentMap[componentPath], componentMap[componentPath]);
          console.log('合并后ComponentMap[componentPath]包含属性:', Object.keys(ComponentMap[componentPath]));
        });
        console.log('ComponentMap结构:', Object.keys(ComponentMap).map(key => ({
          path: key,
          components: Object.keys(ComponentMap[key])
        })));
        console.log(`成功加载 ${channel} 渠道组件映射`);
      } catch (e) {
        console.error(`加载 ${channel} 渠道组件映射失败:`, e);
      }
    });
  } catch (e) {
    console.error('初始化渠道组件失败:', e);
  }
};

// 应用启动时初始化
initChannelComponents();

/**
 * 尝试加载组件
 * @param componentPath 组件的相对路径 (例如 'screens/PlayerPage/index')
 * @param channel 渠道名称 (如果提供)
 * @returns 组件或null
 */
const tryLoadComponent = (componentPath: string, channel?: string): ComponentType<any> | null => {
  console.log('tryLoadComponent', componentPath, channel);
  
  // 检查组件是否在映射表中
  const componentEntry = ComponentMap[componentPath];
  console.log('componentEntry', componentEntry);
  if (!componentEntry) {
    console.error(`[加载组件] 未知组件路径: ${componentPath}`);
    return null;
  }
  
  // 1. 尝试加载渠道组件
  if (channel && channel !== 'default' && componentEntry[channel]) {
    console.log(`[加载组件] 成功加载渠道 ${channel} 组件: ${componentPath}`);
    return componentEntry[channel];
  }
  
  // 2. 使用默认组件
  if (componentEntry['__default__']) {
    console.log(`[加载组件] 使用默认组件: ${componentPath}`);
    return componentEntry['__default__'];
  }
  
  console.error(`[加载组件] 组件不存在: ${componentPath}`);
  return null;
};


// === 通用组件加载机制 ===

// 组件缓存 - 统一管理所有类型组件
const componentsCache: Record<string, Record<string, ComponentType<any> | null>> = {};

/**
 * 获取任意组件，支持渠道覆盖
 * @param componentPath 组件路径
 * @param channel 渠道名
 * @returns 组件
 */
const getComponent = (componentPath: string, channel?: string): ComponentType<any> | null => {
  // 缓存键
  const cacheKey = componentPath;
  const channelKey = channel || '_default_';
  // 初始化缓存
  if (!componentsCache[cacheKey]) {
    componentsCache[cacheKey] = {};
  }

  // 检查缓存
  if (componentsCache[cacheKey][channelKey] !== undefined) {
    return componentsCache[cacheKey][channelKey];
  }
  
  // 加载组件
  const component = tryLoadComponent(componentPath, channel);
  
  // 更新缓存
  componentsCache[cacheKey][channelKey] = component;
  
  return component;
};

// === 导出函数 ===

/**
 * 获取页面组件
 */
export const getDynamicPageComponent = (pagePath: string): ComponentType<any> => {
  const { channel } = useChannel();
  console.log('getDynamicPageComponent', pagePath, channel);
  // 获取对应渠道的页面组件
  const component = getComponent(pagePath, channel);
  
  if (component) {
    return component;
  }
  
  // 未找到组件时的默认处理
  console.error(`[渠道页面] 无法找到页面: ${pagePath}`);
  return () => null;
};
