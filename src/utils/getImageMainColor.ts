import { NativeModules } from 'react-native'
import NativeImage from '../specs/NativeImage'

const defaultReturnColorObj = { r: '255', g: '255', b: '255', a: '1' }

const getImageMainColor: (
  imageUrl: string,
) => Promise<{ r: string; g: string; b: string; a: string }> = (
  imageUrl: string,
) => {
  if (imageUrl) {
    return new Promise((resolve, reject) => {
      NativeImage.getMainColor(imageUrl)
        .then((res: { r: string; g: string; b: string; a: string }) => {
          resolve(res)
        })
        .catch((e: any) => {
          console.log(e.message)
          reject(defaultReturnColorObj)
        })
    })
  } else {
    console.log('请提供图片地址')
    return Promise.resolve(defaultReturnColorObj)
  }
}

export default getImageMainColor
