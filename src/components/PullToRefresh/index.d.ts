import { ReactNode, ComponentType, ReactElement } from 'react';
import { ViewStyle } from 'react-native';

export interface PullToRefreshProps {
  /**
   * 自定义内容，与data/renderItem互斥
   */
  children?: ReactNode;
  
  /**
   * 刷新时的回调函数，必须返回Promise
   * 如果不提供此函数，则禁用下拉刷新功能
   */
  onRefresh?: () => Promise<void>;
  
  /**
   * 传递给FlatList的其他props
   */
  flatListProps?: any;
  
  /**
   * 列表数据
   */
  data?: any[];
  
  /**
   * 渲染列表项的函数
   */
  renderItem?: ({ item, index }: { item: any; index: number }) => ReactNode;
  
  /**
   * 容器样式
   */
  style?: ViewStyle;
  
  /**
   * 刷新加载指示器颜色
   * @default '#FF4F4F'
   */
  refreshHeaderColor?: string;
  
  /**
   * 刷新文本颜色
   * @default '#666'
   */
  refreshTextColor?: string;
  
  /**
   * 下拉时显示的文本
   * @default '下拉并释放即可刷新'
   */
  refreshText?: string;
  
  /**
   * 刷新中显示的文本
   * @default '正在刷新...'
   */
  refreshingText?: string;
  
  /**
   * 列表底部组件
   */
  ListFooterComponent?: ComponentType<any> | ReactElement | null;
  
  /**
   * 列表为空时的组件
   */
  ListEmptyComponent?: ComponentType<any> | ReactElement | null;
  
  /**
   * 为列表项生成key的函数
   * @default (item) => item.id
   */
  keyExtractor?: (item: any, index: number) => string;
}

/**
 * 下拉刷新组件
 * 
 * 支持两种使用模式：
 * 1. FlatList模式 - 提供data和renderItem
 * 2. 自定义内容模式 - 提供children
 */
export default function PullToRefresh(props: PullToRefreshProps): React.ReactElement; 