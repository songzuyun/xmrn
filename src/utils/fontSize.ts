import {xmCarUIFont} from './bigScreen';

// 定义字体配置接口，包含字体大小和字重
interface FontConfig {
    size: number;
    weight: FontWeight;
}

export type FontWeight = 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900'

// 字体大小类型定义
export interface FontSizeStyle {
    // 标题字体
    pageTitle: FontConfig     // 特殊标题、统领页面标题
    largeTitle: FontConfig;   // 大标题
    moduleTitle: FontConfig;  // 次标题、模块标题
    title: FontConfig;        // 标题
    subTitle: FontConfig;     // 副标题
    smallTitle: FontConfig;   // 小标题

    // 正文字体
    body: FontConfig;         // 正文
    bodySmall: FontConfig;    // 小号正文

    // 特殊场景
    button: FontConfig;       // 按钮文字
    navigation: FontConfig;   // 导航栏文字
    tabBar: FontConfig;       // 标签栏文字
}

// 适配不同屏幕的字体大小
const adaptFontSize = (size: number): number => {
    return xmCarUIFont(size);
};

// 默认字体大小配置
const FontSize: FontSizeStyle = {
    pageTitle: {size: adaptFontSize(40), weight: "bold"},
    largeTitle: {size: adaptFontSize(36), weight: 'bold'},
    moduleTitle: {size: adaptFontSize(32), weight: 'normal'},
    body: {size: adaptFontSize(28), weight: 'normal'},
    bodySmall: {size: adaptFontSize(26), weight: 'normal'},
    title: {size: adaptFontSize(24), weight: '500'},
    subTitle: {size: adaptFontSize(22), weight: 'normal'},
    smallTitle: {size: adaptFontSize(20), weight: 'normal'},

    button: {size: adaptFontSize(24), weight: 'bold'},
    navigation: {size: adaptFontSize(24), weight: 'bold'},
    tabBar: {size: adaptFontSize(24), weight: 'bold'},
}

export default FontSize;
