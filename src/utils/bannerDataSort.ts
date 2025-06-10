import { BannerItemData, BannerCardType } from '../types/tabContent';

/**
 * 重排序banner数据，将AI_RADIO_LIST类型的item放在可显示卡片的最后一个位置
 * @param data 原始banner数据数组
 * @param cardCount 可显示的卡片数量
 * @returns 重排序后的数据数组
 */
export const sortBannerData = (data: BannerItemData[], cardCount: number): BannerItemData[] => {
  if (!data || data.length === 0 || cardCount <= 0) {
    return data;
  }

  // 找到AI_RADIO_LIST类型的item
  const aiRadioListItem = data.find(item => item.type === BannerCardType.AI_RADIO_LIST);
  
  if (!aiRadioListItem) {
    return data;
  }

  // 过滤掉AI_RADIO_LIST类型的item
  const otherItems = data.filter(item => item.type !== BannerCardType.AI_RADIO_LIST);
  
  // 如果其他item数量小于cardCount，直接添加到末尾
  if (otherItems.length < cardCount) {
    return [...otherItems, aiRadioListItem];
  }
  
  // 如果其他item数量大于等于cardCount，将AI_RADIO_LIST放在第cardCount个位置
  const result = [...otherItems];
  result.splice(cardCount - 1, 0, aiRadioListItem);
  
  return result;
}; 