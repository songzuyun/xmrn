import { ImageSourcePropType } from 'react-native'
import { useContext } from 'react'
import DarkModeContext from '../context/darkModeContext'

// 定义图片资源类型
type ImageResource = {
  [key: string]: ImageSourcePropType
}

// 预加载所有图片资源
const ImageResources: {
  dark: ImageResource
  light: ImageResource
} = {
  dark: {
    icon_dialog_close: require('../RNImage/dark/icon_dialog_close.webp'),
    icon_dialog_back: require('../RNImage/dark/icon_dialog_back.webp'),
    icon_cover_cd: require('../RNImage/dark/icon_cover_cd.webp')
  },
  light: {
    icon_dialog_close: require('../RNImage/light/icon_dialog_close.webp'),
    icon_dialog_back: require('../RNImage/light/icon_dialog_back.webp'),
    icon_cover_cd: require('../RNImage/light/icon_cover_cd.webp')
  }
}

/**
 * 图片加载工具类
 * 用于加载本地图片，支持深浅色模式
 * 专门用于加载 images/dark 和 images/light 文件夹下的图片
 */
class ImageLoader {
  private static instance: ImageLoader
  private imageCache: Map<string, ImageSourcePropType> = new Map()

  private constructor() { }

  /**
   * 获取单例实例
   */
  public static getInstance(): ImageLoader {
    if (!ImageLoader.instance) {
      ImageLoader.instance = new ImageLoader()
    }
    return ImageLoader.instance
  }

  /**
   * 加载图片
   * @param imageName 图片名称（如：icon_dialog_close）
   * @returns 当前模式对应的图片资源
   * @example
   * // 使用示例：
   * const closeIcon = ImageLoader.loadImage('icon_dialog_close')
   */
  public loadImage(imageName: string): ImageSourcePropType {
    if (!imageName) {
      console.error('Image name cannot be empty')
      return {}
    }

    const isDarkMode = useContext(DarkModeContext)
    const cacheKey = `${isDarkMode ? 'dark' : 'light'}_${imageName}`

    // 检查缓存
    if (this.imageCache.has(cacheKey)) {
      return this.imageCache.get(cacheKey)!
    }

    try {
      // 尝试加载深色模式图片
      if (isDarkMode) {
        const darkImage = ImageResources.dark[imageName]
        if (darkImage) {
          this.imageCache.set(cacheKey, darkImage)
          return darkImage
        }
        console.warn(`Dark mode image not found: ${imageName}, falling back to light mode`)
      }

      // 加载浅色模式图片
      const lightImage = ImageResources.light[imageName]
      if (lightImage) {
        this.imageCache.set(cacheKey, lightImage)
        return lightImage
      }

      console.error(`Image not found: ${imageName}`)
      return {}
    } catch (error) {
      console.error(`Error loading image: ${imageName}`, error)
      return {}
    }
  }

  /**
   * 清除图片缓存
   */
  public clearCache(): void {
    this.imageCache.clear()
  }
}

export default ImageLoader.getInstance() 