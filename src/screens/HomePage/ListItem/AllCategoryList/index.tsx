import { View, StyleSheet, NativeModules } from 'react-native'
import React, { memo, useEffect, useState } from 'react'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import { TabContentAllCategoryList } from '../../../../types/tabContent'
import AllCategoryItem from './AllCategoryItem'
import isEqual from 'lodash.isequal'
import { useContainerSize } from '../../../../context/ContainerSizeContext'
import NativeActivityConfig from '../../../../specs/NativeActivityConfig'
import eventNewReport from '../../../../eventReport/eventNewReport'

type Props = {
  data: TabContentAllCategoryList
}

const AllCategoryList = ({ data }: Props) => {
  const [itemWidth, setItemWidth] = useState(0);
  // 直接定义常量，不需要使用状态管理
  const itemMargin = xmCarUIHSpace(32);
  const [itemsPerRow, setItemsPerRow] = useState(4); // 默认每行4个
  const { containerWidth, isLoading } = useContainerSize();


  useEffect(() => {
    eventNewReport.allCategoryExpo()
  }, [])

  // 初始化布局信息
  useEffect(() => {
    if (!isLoading && containerWidth) {
      const initScreen = async () => {
        let rowItems = 4
        // 根据屏幕类型决定每行显示个数
        try {
          const screenType = await NativeActivityConfig.getScreenType();
          console.log('🖥️🖥️🖥️获取屏幕类型', screenType);
          // 如果返回的值小于1右移4位(16)，则显示4个，否则显示3个
          rowItems = screenType < (1 << 4) ? 4 : 3;
          console.log('rowItems', rowItems)
          setItemsPerRow(rowItems);

          const totalMargin = itemMargin * (rowItems - 1); // 使用常量itemMargin
          console.log('totalMargin', totalMargin)
          const containerInnerWidth = containerWidth - xmCarUIHSpace(52) * 2; // 容器内部宽度（减去左右边距）
          console.log('containerInnerWidth', containerInnerWidth)
          // 重新计算每个项目的宽度，确保它们能够正确排列
          const calculatedItemWidth = Math.floor((containerInnerWidth - totalMargin) / rowItems);
          console.log('calculatedItemWidth', calculatedItemWidth)
          setItemWidth(calculatedItemWidth);
        } catch (error) {
          console.log('获取屏幕类型失败', error);
          // 失败则默认为4个
          setItemsPerRow(4);

          const totalMargin = itemMargin * 3; // 使用常量itemMargin
          const containerInnerWidth = containerWidth - xmCarUIHSpace(52) * 2; // 容器内部宽度（减去左右边距）
          const calculatedItemWidth = Math.floor((containerInnerWidth - totalMargin) / 4);

          setItemWidth(calculatedItemWidth);
        }
      };

      initScreen();
    }
  }, [containerWidth, isLoading]);

  console.log('itemWidth', itemWidth)
  console.log('containerWidth', containerWidth)
  console.log('itemMargin', itemMargin)
  console.log('itemsPerRow', itemsPerRow)
  if (itemWidth === 0) {
    return null
  }

  // 获取分类列表数据
  const categoryList = data.module_data?.category_list || [];
  const totalItems = categoryList.length;

  return (
    <View style={styles.container}>
      <View style={styles.listWrapper}>
        {categoryList.map((item, index) => {
          return (
            <AllCategoryItem
              key={index}
              item={item}
              index={index}
              width={itemWidth}
              margin={itemMargin}
              itemsPerRow={itemsPerRow}
              totalItems={totalItems}
            />
          );
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listWrapper: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginHorizontal: xmCarUIHSpace(52),
    marginBottom: xmCarUIVSpace(60),
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
})

export default memo(AllCategoryList, isEqual)
