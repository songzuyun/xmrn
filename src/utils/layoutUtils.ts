import { xmCarUIHSpace } from './bigScreen';

// 列表类型枚举
export enum ListType {
  Banner = 'Banner',
  Current_Listen = 'Current_Listen',
  Media_Card = 'Media_Card',
  Album_Card = 'Album_Card',
  All_Category = 'All_Category'
}

/**
 * 根据容器宽度和列表类型计算每行显示的数量
 * @param width 容器宽度
 * @param type 列表类型
 * @returns 每行显示的数量
 */
export function getItemsPerRow(width: number, type: ListType): number {
  // 使用spaceFor转换的宽度进行比较
  const convertedWidth = width;
  
  if (type === ListType.All_Category) return 4; // All_Category 类型固定每行显示4个
  
  if (convertedWidth < xmCarUIHSpace(912)) {
    // 宽度 < 912
    if (type === ListType.Album_Card) return 2;
    return type === ListType.Current_Listen ? 0 : 1;
  } else if (convertedWidth < xmCarUIHSpace(1300)) {
    // 宽度 < 1300
    if (type === ListType.Album_Card) return 4;
    return type === ListType.Current_Listen ? 3 : 2;
  } else if (convertedWidth < xmCarUIHSpace(1708)) {
    // 宽度 < 1708
    if (type === ListType.Album_Card) return 5;
    if (type === ListType.Banner) return 3;
    if (type === ListType.Media_Card) return 2;
    return 4; // Current_Listen
  } else if (convertedWidth < xmCarUIHSpace(2400)) {
    // 宽度 < 2400
    if (type === ListType.Album_Card) return 7;
    if (type === ListType.Banner) return 4;
    if (type === ListType.Media_Card) return 2;
    return 5; // Current_Listen
  } else if (convertedWidth < xmCarUIHSpace(3200)) {
    // 宽度 < 3200
    if (type === ListType.Album_Card) return 9;
    if (type === ListType.Banner) return 4;
    if (type === ListType.Media_Card) return 2;
    return 4; // Current_Listen
  } else {
    // 宽度 >= 3200
    if (type === ListType.Album_Card) return 9;
    if (type === ListType.Banner) return 4;
    if (type === ListType.Media_Card) return 3;
    return 7; // Current_Listen
  }
} 