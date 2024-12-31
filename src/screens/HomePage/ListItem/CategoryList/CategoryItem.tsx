import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { Touch } from '@xmly/rn-components'
import { Toast } from '@xmly/rn-sdk'
import { CategoryItemData } from '../../../../types/tabContent'
import CoverImage from '../../../../components/CoverImage'
import { xmUIEle, xmUIFont } from '../../../../utils/bigScreen'

type Props = {
  item: CategoryItemData
  index: number
}

const CategoryItem = ({ item, index }: Props) => {
  const handleJumpCategoryPage = () => {
    Toast.info('跳转到分类详情页')
  }

  const renderImageInnerContent = () => (
    <View style={styles.labelWrapper}>
      <Text style={styles.label}>{item.display_name || item.name}</Text>
    </View>
  )

  return (
    <Touch activeOpacity={1} onPress={handleJumpCategoryPage}>
      <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
        <CoverImage
          withLineGradient={true}
          colors={[item.color_top, item.color_bottom]}
          renderImageInnerContent={renderImageInnerContent}
        />
      </View>
    </Touch>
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
    fontFamily: 'HarmonyOS_Sans_SC',
  },
})
