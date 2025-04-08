import { View, StyleSheet } from 'react-native'
import React, { memo, useEffect, useState } from 'react'
import { TabContentBannerList } from '../../../../types/tabContent'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import BannerItem from './BannerItem'
import { BANNER_MAX_LENGTH } from '../../../../constants'
import isEqual from 'lodash.isequal'
import { getContainerWidth } from '../../../../utils/containerSize'
import { ListType, getItemsPerRow } from '../../../../utils/layoutUtils'
import { useContainerSize } from '../../../../context/ContainerSizeContext'

type Props = {
  data: TabContentBannerList
}

const BannerList = ({ data }: Props) => {
  const [itemsPerRow, setItemsPerRow] = useState(3) // 默认每行3个
  const [itemWidth, setItemWidth] = useState(0) // 计算得到的项目宽度
  const bannerSpace = xmCarUIHSpace(32) // banner间距
  const { containerWidth } = useContainerSize();

  useEffect(() => {
    if (containerWidth) {
      const count = getItemsPerRow(containerWidth, ListType.Banner)
      console.log('banner count = ' + count)
      setItemsPerRow(count)
      
      // 计算每个项目的宽度
      const totalMargin = bannerSpace * (count - 1) // 间距总宽度
      const containerInnerWidth = containerWidth - xmCarUIHSpace(52) * 2 // 容器内部宽度（减去左右边距）
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / count
      setItemWidth(calculatedItemWidth)
    }
  }, [containerWidth, bannerSpace]);

  // 如果宽度未计算完成，不渲染组件
  if (itemWidth <= 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.listWrapper}>
        {data.module_data.card_list
          ?.slice(0, Math.min(data.module_data.card_list.length, itemsPerRow))
          .map((item, index) => {
            return (
              <BannerItem 
                key={index} 
                item={item} 
                index={index} 
                width={itemWidth}
                style={{
                  marginLeft: index === 0 ? 0 : bannerSpace
                }}
              />
            )
          })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrapper: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginHorizontal: xmCarUIHSpace(52),
    marginBottom: xmCarUIVSpace(45),
  },
})

export default memo(BannerList, isEqual)
