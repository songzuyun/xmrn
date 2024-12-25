import { View, StyleSheet } from 'react-native'
import React from 'react'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import { TabContentAllCategoryList } from '../../../../types/tabContent'
import AllCategoryItem from './AllCategoryItem'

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

export default AllCategoryList

const styles = StyleSheet.create({
  container: { flex: 1 },
  listWrapper: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginHorizontal: xmUIHSpace(52),
    marginBottom: xmUIVSpace(60),
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
})
