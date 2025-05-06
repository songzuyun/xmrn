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

export function formatPlayCount(count: number): string {
    if (count >= 100000000) {
        return (count / 100000000).toFixed(1) + '亿';
    } else if (count >= 10000) {
        return (count / 10000).toFixed(1) + '万';
    }
    return count.toString();
}