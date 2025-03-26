import { View, StyleSheet } from 'react-native'
import React, { memo } from 'react'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import { TabContentAllCategoryList } from '../../../../types/tabContent'
import AllCategoryItem from './AllCategoryItem'
import isEqual from 'lodash.isequal'

type Props = {
  data: TabContentAllCategoryList
}

const AllCategoryList = ({ data }: Props) => {
  return (
    <View style={styles.container}>
      <View style={styles.listWrapper}>
        {data.module_data?.category_list?.map((item, index) => {
          return <AllCategoryItem key={index} item={item} index={index} />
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
