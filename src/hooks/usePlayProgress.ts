import { useContext } from 'react';
import PlayProgressContext from '../context/playProgressContext';

/**
 * 播放进度钩子，用于获取当前播放时间和总时长
 * @returns 包含currentTime和duration的对象
 */
export const usePlayProgress = () => {
  const context = useContext(PlayProgressContext);
  if (context === undefined) {
    throw new Error('usePlayProgress must be used within a PlayProgressProvider');
  }
  return context;
}; 