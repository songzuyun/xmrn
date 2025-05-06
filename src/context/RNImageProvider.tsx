import React, { ReactNode, useMemo } from 'react'
import { RNImageContext } from './RNImageContext'
import { ThemeImages, light as lightImages, dark as darkImages } from '../RNImage'
import useApp from '../hooks/useApp'

interface RNImageProviderProps {
  children: ReactNode
}

const RNImageProvider: React.FC<RNImageProviderProps> = ({ children }) => {
  const { isDarkMode } = useApp()

  // 根据当前主题选择图片集合
  const themeImages = useMemo<ThemeImages>(() => {
    // 如果是深色模式，将浅色模式作为基础，然后覆盖需要特殊处理的图片
    if (isDarkMode) {
      // 合并light和dark的图片，dark中的会覆盖light中的同名图片
      return { ...lightImages, ...darkImages };
    }
    // 浅色模式直接返回
    return lightImages;
  }, [isDarkMode])

  return (
    <RNImageContext.Provider value={themeImages}>
      {children}
    </RNImageContext.Provider>
  )
}

export default RNImageProvider