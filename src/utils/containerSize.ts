import { NativeModules, Dimensions } from 'react-native';

/**
 * 从原生端获取容器宽度
 * 如果原生方法调用失败，则回退到使用Dimensions API
 */
export const getContainerWidth = async (): Promise<number> => {
  try {
    const width = await NativeModules.Business.getContainerWidth();
    return width;
  } catch (error) {
    console.log('getContainerWidth error', error);
    // 调用失败时回退到使用Dimensions
    return Dimensions.get('window').width;
  }
};

/**
 * 从原生端获取容器高度
 * 如果原生方法调用失败，则回退到使用Dimensions API
 */
export const getContainerHeight = async (): Promise<number> => {
  try {
    const height = await NativeModules.Business.getContainerHeight();
    return height;
  } catch (error) {
    console.log('getContainerHeight error', error);
    // 调用失败时回退到使用Dimensions
    return Dimensions.get('window').height;
  }
}; 