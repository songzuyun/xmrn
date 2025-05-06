import { useContext } from 'react'
import { ImageSourcePropType } from 'react-native'
import { RNImageContext } from '../context/RNImageContext'
import { ThemeImages } from '../RNImage'

/**
 * 获取当前主题下的图片资源
 * @returns 主题图片对象
 */
const useRNImage = (): ThemeImages => {
  const themeImages = useContext(RNImageContext)
  
  if (!themeImages) {
    throw new Error('useRNImage must be used within a RNImageProvider')
  }
  
  return themeImages
}

export default useRNImage 