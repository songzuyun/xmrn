import { NativeModules } from 'react-native'
import NativeImage from '../specs/NativeImage'

/**
 * HSL转RGBA颜色格式
 * @param h 色相 (0-360)
 * @param s 饱和度 (0-100)
 * @param l 亮度 (0-100)
 * @param alpha 透明度 (0-1)
 * @returns RGBA格式字符串
 */
const hslToRgba = (h: number, s: number, l: number, alpha: number = 1): string => {
  // 转换为0-1范围
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 60) {
    r = c; g = x; b = 0;
  } else if (60 <= h && h < 120) {
    r = x; g = c; b = 0;
  } else if (120 <= h && h < 180) {
    r = 0; g = c; b = x;
  } else if (180 <= h && h < 240) {
    r = 0; g = x; b = c;
  } else if (240 <= h && h < 300) {
    r = x; g = 0; b = c;
  } else if (300 <= h && h < 360) {
    r = c; g = 0; b = x;
  }

  // 转为0-255范围
  r = Math.round((r + m) * 255);
  g = Math.round((g + m) * 255);
  b = Math.round((b + m) * 255);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/**
 * 类型定义：ListenItem或Banner
 */
enum ItemType {
  ListenItem,
  Banner
}

/**
 * HSL结果接口定义
 */
interface HSLResult {
  h: number;
  s: number;
  l: number;
}

/**
 * 根据H值获取颜色区间对应的HSL值（ListenItem类型）
 * @param h 色相值
 * @returns 返回对应的左上和右下HSL值
 */
const getHSLValuesByHue = (h: number): { topLeft: number[], bottomRight: number[] } => {
  // 默认值，对应所有H值下
  let topLeft = [220, 10, 45];
  let bottomRight = [230, 10, 60];

  // 根据H值确定区间
  if (h >= 0 && h <= 10) {
    topLeft = [358, 65, 70];
    bottomRight = [0, 65, 80];
  } else if (h >= 320 && h <= 340) {
    topLeft = [343, 70, 70];
    bottomRight = [340, 70, 80];
  } else if (h >= 341 && h <= 360) {
    topLeft = [350, 65, 70];
    bottomRight = [0, 65, 80];
  } else if (h >= 11 && h <= 20) {
    topLeft = [15, 75, 70];
    bottomRight = [20, 75, 80];
  } else if (h >= 21 && h <= 30) {
    topLeft = [25, 75, 70];
    bottomRight = [42, 75, 80];
  } else if (h >= 31 && h <= 49) {
    topLeft = [48, 80, 65];
    bottomRight = [58, 80, 75];
  } else if (h >= 50 && h <= 60) {
    topLeft = [53, 80, 65];
    bottomRight = [63, 80, 75];
  } else if (h >= 61 && h <= 80) {
    topLeft = [65, 65, 65];
    bottomRight = [75, 70, 75];
  } else if (h >= 81 && h <= 140) {
    topLeft = [110, 60, 70];
    bottomRight = [130, 60, 80];
  } else if (h >= 141 && h <= 174) {
    topLeft = [150, 65, 75];
    bottomRight = [170, 60, 80];
  } else if (h >= 175 && h <= 194) {
    topLeft = [175, 60, 65];
    bottomRight = [190, 60, 75];
  } else if (h >= 195 && h <= 214) {
    topLeft = [210, 80, 70];
    bottomRight = [220, 80, 75];
  } else if (h >= 215 && h <= 234) {
    topLeft = [220, 65, 65];
    bottomRight = [240, 100, 85];
  } else if (h >= 235 && h <= 270) {
    topLeft = [260, 75, 75];
    bottomRight = [240, 85, 85];
  } else if (h >= 271 && h <= 319) {
    topLeft = [300, 70, 80];
    bottomRight = [280, 70, 85];
  }

  return { topLeft, bottomRight };
};

/**
 * 根据H值获取颜色区间对应的HSL值（Banner类型）
 * @param h 色相值
 * @returns 返回对应的左上和右下HSL值
 */
const getHSLValuesByHueBanner = (h: number): { topLeft: number[], bottomRight: number[] } => {
  // 默认值，对应所有H值下当前小卡片
  let topLeft = [220, 10, 45];
  let bottomRight = [230, 10, 60];

  // 根据H值确定区间
  if (h >= 0 && h <= 10) { // 红
    topLeft = [0, 70, 55];
    bottomRight = [7, 70, 75];
  } else if (h >= 320 && h <= 340) { // 红紫
    topLeft = [337, 70, 55];
    bottomRight = [347, 70, 75];
  } else if (h >= 341 && h <= 360) { // 红紫
    topLeft = [349, 70, 55];
    bottomRight = [359, 70, 75];
  } else if (h >= 11 && h <= 20) { // 橙
    topLeft = [12, 80, 55];
    bottomRight = [22, 80, 75];
  } else if (h >= 21 && h <= 30) { // 橙黄
    topLeft = [27, 100, 55];
    bottomRight = [42, 98, 60];
  } else if (h >= 31 && h <= 49) { // 橙黄
    topLeft = [47, 100, 43];
    bottomRight = [52, 85, 70];
  } else if (h >= 50 && h <= 60) { // 黄
    topLeft = [57, 100, 40];
    bottomRight = [67, 77, 70];
  } else if (h >= 61 && h <= 80) { // 黄绿
    topLeft = [77, 85, 40];
    bottomRight = [87, 80, 72];
  } else if (h >= 81 && h <= 140) { // 绿
    topLeft = [127, 60, 45];
    bottomRight = [137, 67, 75];
  } else if (h >= 141 && h <= 174) { // 绿蓝
    topLeft = [157, 80, 40];
    bottomRight = [167, 80, 73];
  } else if (h >= 175 && h <= 194) { // 绿蓝
    topLeft = [177, 80, 38];
    bottomRight = [190, 80, 77];
  } else if (h >= 195 && h <= 214) { // 蓝
    topLeft = [210, 100, 47];
    bottomRight = [200, 100, 60];
  } else if (h >= 215 && h <= 234) { // 蓝紫
    topLeft = [227, 85, 65];
    bottomRight = [237, 85, 82];
  } else if (h >= 235 && h <= 270) { // 冷紫
    topLeft = [257, 85, 65];
    bottomRight = [267, 85, 85];
  } else if (h >= 271 && h <= 319) { // 暖紫
    topLeft = [307, 80, 65];
    bottomRight = [317, 80, 85];
  }

  return { topLeft, bottomRight };
};

/**
 * 获取图片主色调HSL值并转换为背景色
 * @param cover 图片URL
 * @param type 类型，ListenItem或Banner，默认为Banner
 * @returns Promise<{topLeft: string, bottomRight: string}> 返回左上和右下的RGBA颜色值
 */
const getItemBackgroundColor = (cover: string, type: ItemType = ItemType.Banner): Promise<{topLeft: string, bottomRight: string}> => {
  if (!cover) {
    console.log('请提供图片地址')
    return Promise.resolve({
      topLeft: 'rgba(0, 0, 0, 0.4)',
      bottomRight: 'rgba(0, 0, 0, 1)'
    });
  }

  return new Promise((resolve, reject) => {
    NativeImage.getMainColorHSLWithUrl(cover)
      .then((res: HSLResult) => {
        console.log('getMainColorHSLWithUrl res = ', res)
        // 获取H值（直接使用h属性）
        const h = Math.round(res.h);
        
        // 根据类型选择不同的HSL值获取函数
        const { topLeft, bottomRight } = type === ItemType.ListenItem 
          ? getHSLValuesByHue(h)
          : getHSLValuesByHueBanner(h);
        
        // 转换为RGBA，如果是ListenItem类型则添加0.1的透明度
        const alpha = type === ItemType.ListenItem ? 0.1 : 1;
        const topLeftRgba = hslToRgba(topLeft[0], topLeft[1], topLeft[2], alpha);
        const bottomRightRgba = hslToRgba(bottomRight[0], bottomRight[1], bottomRight[2], alpha);
        
        resolve({
          topLeft: topLeftRgba,
          bottomRight: bottomRightRgba
        });
      })
      .catch((e: any) => {
        console.log(e.message);
        reject({
          topLeft: 'rgba(0, 0, 0, 0.4)',
          bottomRight: 'rgba(0, 0, 0, 1)'
        }); // 错误时返回白色
      })
  })
}

export { ItemType }
export default getItemBackgroundColor 