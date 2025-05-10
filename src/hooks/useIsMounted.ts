import { useRef, useEffect } from 'react';

/**
 * 自定义Hook，用于跟踪组件是否已挂载
 * 
 * 使用方法:
 * const isMounted = useIsMounted();
 * 
 * 异步操作完成后，在设置状态前检查组件是否仍然挂载：
 * if (isMounted.current) {
 *   setState(newValue);
 * }
 * 
 * @returns 一个引用对象，其current值表示组件是否已挂载
 */
export const useIsMounted = () => {
  const isMounted = useRef(true);
  
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);
  
  return isMounted;
};

export default useIsMounted; 