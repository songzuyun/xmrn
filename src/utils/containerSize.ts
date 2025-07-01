import { NativeModules, Dimensions, PixelRatio } from 'react-native';
import NativeActivityConfig from '../specs/NativeActivityConfig';
import NativeLog from '../specs/NativeLog';

/**
 * 从原生端获取容器宽度
 * 如果原生方法调用失败，则回退到使用Dimensions API
 */
export const getContainerWidth = async (): Promise<number> => {
  try {
    const width = NativeActivityConfig.getContainerWidth();
    NativeLog.i("contanerSize","rn getContainerWidth = " + width);
    NativeLog.i("contanerSize","screen width = " + Dimensions.get('window').width);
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
    const height = await NativeActivityConfig.getContainerHeight();
    NativeLog.i("contanerSize","rn getContainerHeight = " + height);
    NativeLog.i("contanerSize","density = " + PixelRatio.get());
    NativeLog.i("contanerSize","screen height = " + Dimensions.get('window').height);
    return height;
  } catch (error) {
    console.log('getContainerHeight error', error);
    // 调用失败时回退到使用Dimensions
    return Dimensions.get('window').height;
  }
}; 

/**
 * 从原生端获取页面布局方向，默认横屏
 * 0: 未定义
 * 1: 竖屏
 * 2: 横屏
 */
export const getLayoutOrientation = async (): Promise<number> => {
  try {
    const orientation = await NativeActivityConfig.getLayoutOrientation();
    return orientation;
  } catch (error) {
    console.log('getLayoutOrientation error', error);
    // 调用失败时回退到使用Dimensions
    return 2;
  }
}; 


