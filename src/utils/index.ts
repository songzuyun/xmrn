import React from 'react';
import { Text } from 'react-native';

export const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms))

export { default as getItemBackgroundColor } from './getItemBackgroundColor'

export function getParamsFromMediaId(mediaId: string): Record<string, string> {
  const params: Record<string, string> = {};
  if (!mediaId) return params;
  const queryIndex = mediaId.indexOf('?');
  if (queryIndex === -1) return params;
  const query = mediaId.slice(queryIndex + 1);
  const paramsArr = query.split('&');
  for (const param of paramsArr) {
    const [key, value] = param.split('=');
    if (key && value) {
      params[key] = value;
    }
  }
  return params;
}

/**
 * 获取URL的query参数
 * @param url 
 * @returns 
 */
export function getParamsFromUrl(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  if (!url) return params;
  const queryIndex = url.indexOf('?');
  if (queryIndex === -1) return params;
  const query = url.slice(queryIndex + 1);
  const paramsArr = query.split('&');
  for (const param of paramsArr) {
      const index = param.indexOf('=');
      const key = param.slice(0, index)
      const value = param.slice(index + 1)
    if (key && value && value !== 'undefined') {
      params[key] = value;
    }
  }
  return params;
}

/**
 * 将对象转换为URL查询参数字符串
 * @param {Object} params - 需要转换的参数对象
 * @returns {string} 转换后的查询参数字符串
 */
export function objectToQueryParams(params: Object) {
  if (!params || typeof params !== 'object' || Object.keys(params).length === 0) {
    return '';
  }

  const queryParts: string[] = [];

  // 遍历对象的每个属性
  Object.entries(params).forEach(([key, value]) => {
    // 跳过值为undefined或null的属性
    if (value === undefined || value === null) return;

    // 处理数组类型的值（如 ?ids=1&ids=2）
    if (Array.isArray(value)) {
      value.forEach(item => {
        const encodedKey = encodeURIComponent(key);
        const encodedValue = encodeURIComponent(item);
        queryParts.push(`${encodedKey}=${encodedValue}`);
      });
    } else {
      // 处理普通类型值
      const encodedKey = encodeURIComponent(key);
      const encodedValue = encodeURIComponent(value);
      queryParts.push(`${encodedKey}=${encodedValue}`);
    }
  });

  if (queryParts.length === 0) return '';

  const queryString = queryParts.join('&');
  return queryString
}

/**
 * 获取URL中的path
 * @param {string} url - 需要处理的URL
 * @returns {string} 去除查询参数后的URL
 */
export function getUrlPath(url: string) {
  if (!url) return url;

  // 检查是否包含查询参数
  const queryIndex = url.indexOf('?');

  // 没有查询参数则直接返回原URL
  if (queryIndex === -1) {
    return url;
  }

  // 检查是否有哈希值(#)，需要保留哈希部分
  const hashIndex = url.indexOf('#');

  if (hashIndex !== -1 && hashIndex < queryIndex) {
    // 哈希在查询参数之前，说明查询参数在哈希之后，这种情况比较少见
    // 只去除?及之后到#之前的部分
    return url.substring(0, queryIndex) + url.substring(hashIndex);
  } else {
    // 正常情况：去除?及之后的所有内容（包括哈希）
    // 或者只去除查询参数，保留哈希
    return hashIndex === -1
      ? url.substring(0, queryIndex)
      : url.substring(0, queryIndex) + url.substring(hashIndex);
  }
}

export function formatPlayCount(count: number): string {
  if (count >= 100000000) {
    return (count / 100000000).toFixed(1) + '亿';
  } else if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万';
  }
  return count.toString();
}