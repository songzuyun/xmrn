import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { CategoryItemData } from '../../../../types/tabContent'
import CoverImage from '../../../../components/CoverImage'
import { xmUIEle, xmUIFont } from '../../../../utils/bigScreen'

type Props = {
  item: CategoryItemData
  index: number
}

const CategoryItem = ({ item, index }: Props) => {
  const renderImageInnerContent = () => (
    <View style={styles.labelWrapper}>
      <Text style={styles.label}>{item.display_name}</Text>
    </View>
  )
  return (
    <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
      <CoverImage
        cover={''}
        withLineGradient={true}
        colors={[item.color_top, item.color_bottom]}
        renderImageInnerContent={renderImageInnerContent}
      />
    </View>
  )
}

export default CategoryItem

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginLeft: xmUIEle(28.5),
  },
  labelWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  label: {
    fontSize: xmUIFont(30),
    color: '#fff',
    textAlign: 'center',
  },
})
