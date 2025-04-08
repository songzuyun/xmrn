import { View, StyleSheet, NativeModules } from 'react-native'
import React, { memo, useEffect, useState } from 'react'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import { TabContentAllCategoryList } from '../../../../types/tabContent'
import AllCategoryItem from './AllCategoryItem'
import isEqual from 'lodash.isequal'
import { getContainerWidth } from '../../../../utils/containerSize'
import { ListType, getItemsPerRow } from '../../../../utils/layoutUtils'

type Props = {
  data: TabContentAllCategoryList
}

const AllCategoryList = ({ data }: Props) => {
  const [itemWidth, setItemWidth] = useState(0);
  const [itemMargin, setItemMargin] = useState(xmCarUIHSpace(32));
  const [itemsPerRow, setItemsPerRow] = useState(4); // 默认每行4个

  // 初始化布局信息
  const initLayout = async () => {
    try {
      const width = await getContainerWidth();
      let rowItems = 4
      // 根据屏幕类型决定每行显示个数
      try {
        const screenType = await NativeModules.Business.getScreenType();
        console.log('🖥️🖥️🖥️获取屏幕类型', screenType);
        // 如果返回的值小于1右移4位(16)，则显示4个，否则显示3个
        rowItems = screenType < (1 << 4) ? 4 : 3;
        setItemsPerRow(rowItems);
      } catch (error) {
        console.log('获取屏幕类型失败', error);
        // 失败则默认为4个
        setItemsPerRow(4);
      }
      
      const totalMargin = xmCarUIHSpace(32) * (rowItems - 1); // 间距总宽度
      const containerInnerWidth = width - xmCarUIHSpace(52) * 2; // 容器内部宽度（减去左右边距）
      const calculatedItemWidth = (containerInnerWidth - totalMargin) / rowItems;
      
      setItemWidth(calculatedItemWidth);
      setItemMargin(xmCarUIHSpace(32));
    } catch (error) {
      console.error('获取布局信息失败', error);
    }
  };

  useEffect(() => {
    initLayout();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.listWrapper}>
        {data.module_data?.category_list?.map((item, index) => {
          return (
            <AllCategoryItem 
              key={index} 
              item={item} 
              index={index} 
              width={itemWidth}
              margin={itemMargin}
              itemsPerRow={itemsPerRow}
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
