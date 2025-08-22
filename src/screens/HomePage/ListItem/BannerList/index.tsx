import { View, StyleSheet } from 'react-native'
import React, { memo, useEffect, useState } from 'react'
import { BannerItemData, TabContentBannerList } from '../../../../types/tabContent'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import BannerItem from './BannerItem'
import { BANNER_MAX_LENGTH } from '../../../../constants'
import isEqual from 'lodash.isequal'
import { ListType, getItemsPerRow } from '../../../../utils/layoutUtils'
import { useContainerSize } from '../../../../context/ContainerSizeContext'
import { sortBannerData } from '../../../../utils/bannerDataSort'
import eventReport from '../../../../eventReport'
import eventNewReport from '../../../../eventReport/eventNewReport'
import { hitSlop, safetyToString, xmUIHSpace } from '@xmly/rn-utils'

type Props = {
  data: TabContentBannerList
}

const BannerList = ({ data }: Props) => {
  const [itemsPerRow, setItemsPerRow] = useState(3) // 默认每行3个
  const [itemWidth, setItemWidth] = useState(0) // 计算得到的项目宽度
  const bannerSpace = xmCarUIHSpace(32) // banner间距
  const { containerWidth } = useContainerSize();
  const [realData, setRealData] = useState<BannerItemData[]>([])

  console.log('data = ', data)
  useEffect(() => {
    if (containerWidth) {
      const count = getItemsPerRow(containerWidth, ListType.Banner)
      console.log('BANNER', 'banner count = ' + count)
      setItemsPerRow(count)

      //产品要求banner 最后一个显示电台列表，需要对数据的数组进行重排序
      const cardCount = Math.min(data.module_data.card_list.length, count)

      console.log('BANNER', 'cardCount = ', cardCount)
      // 计算每个项目的宽度
      const totalMargin = bannerSpace * (count - 1) // 间距总宽度
      const containerInnerWidth = containerWidth - xmCarUIHSpace(52) * 2 // 容器内部宽度（减去左右边距）
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / count
      setItemWidth(calculatedItemWidth)

      // 重排序
      const sortedData = sortBannerData(data.module_data.card_list, cardCount)
      setRealData(sortedData)
    }
  }, [containerWidth, bannerSpace]);

  // 如果宽度未计算完成，不渲染组件
  if (itemWidth <= 0) {
    return null;
  }

  const handleExpo = () => {
    // eventReport.recommendBannerExpo({
    //   amount: realData.length.toString(),
    // })
    eventNewReport.recommendPageCardExpo({ cardId: safetyToString(data.id), cardName: data.title })
  }

  return (
    <View style={styles.container} onLayout={handleExpo}>
      <View style={styles.listWrapper}>
        {realData?.slice(0, Math.min(realData.length, itemsPerRow))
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
                moduleId={safetyToString(data.id)}
                moduleName={data.title}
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
