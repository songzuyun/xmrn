import React from 'react';
import { Text } from 'react-native';
import CryptoJS from 'crypto-js';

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

// 生成32的流水号
export function generate32Serial() {
  // 定义可用字符集（数字和大小写字母）
  const chars = '123456789abcdefghijklmnopqrstuvwxyz';
  let serial = '';

  // 获取当前时间戳（毫秒级）
  const timestamp = Date.now().toString();

  // 计算需要生成的随机字符长度（32位减去时间戳的长度）
  const randomLength = 32 - timestamp.length;

  // 生成随机字符
  for (let i = 0; i < randomLength; i++) {
    // 随机从字符集中选择一个字符
    const randomIndex = Math.floor(Math.random() * chars.length);
    serial += chars[randomIndex];
  }

  // 拼接随机字符和时间戳，确保总长度为32位
  const result = serial + timestamp;

  // 验证长度是否正确（防止时间戳过长的极端情况）
  if (result.length !== 32) {
    console.warn(`生成的流水号长度为${result.length}，不是32位`);
  }

  return result;
}

// aes加密
export function encryptWithAes(data: string, base64Secret: string) {
  // 1. 解码Base64格式的密钥
  const key = CryptoJS.enc.Base64.parse(base64Secret);

  // 2. 配置AES加密参数：ECB模式 + PKCS5填充
  const encrypted = CryptoJS.AES.encrypt(data, key, {
    mode: CryptoJS.mode.ECB,       // 明确指定ECB模式
    padding: CryptoJS.pad.Pkcs7    // PKCS5与PKCS7在AES中兼容
  });

  // 3. 返回Base64编码的加密结果
  return encrypted.toString();
}