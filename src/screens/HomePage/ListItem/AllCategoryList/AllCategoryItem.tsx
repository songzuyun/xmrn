import { StyleSheet, Text, View, NativeModules } from 'react-native'
import React, { useContext } from 'react'
import { AllCategoryItemData } from '../../../../types/tabContent'
import { xmCarUIEle, xmCarUIFont, xmCarUIVSpace } from '../../../../utils/bigScreen'
import { ALL_CATEGORY_LIST_LENGTH_ONE_LINE } from '../../../../constants'
import { FastImage, Touch } from '@xmly/rn-components'
import { ThemeContext } from '../../../../context/themeContext'
import { Toast } from '@xmly/rn-sdk'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'

type Props = {
  item: AllCategoryItemData
  index: number
  width: number
  margin: number
  itemsPerRow?: number
}

const AllCategoryItem = ({ item, index, width, margin, itemsPerRow = 4 }: Props) => {
  const theme = useContext(ThemeContext)
  console.log('item', JSON.stringify(item))
  
  // 计算图片的最大宽度 - 184与容器宽度-64的最小值
  const imageMaxWidth = Math.min(xmCarUIEle(184), width - xmCarUIEle(64));
  
  const handleJumpCategoryPage = () => {
    // 跳转到原生分类页面
    NativeModules.Page.start(`tingcar://open?msg_type=category_single&category_id=${item.id}&category_name=${item.title}`)
    eventReport.allCategoryClick({
      tabType: safetyToString(item.id),
      tabname: item.title,
    })
  }

  return (
    <View
      style={[
        { width },
        (index + 1) % itemsPerRow !== 0 ? { marginRight: margin } : null,
        { marginBottom: xmCarUIVSpace(46) }
      ]}>
      <Touch activeOpacity={1} onPress={handleJumpCategoryPage}>
        <View
          style={[
            styles.container,
            { backgroundColor: theme.all_category_item_bg_color }
          ]}>
          <Text 
            style={[
              styles.label,
              { color: theme.all_category_item_label_color }
            ]} 
            numberOfLines={1} 
            ellipsizeMode="tail">
            {item.title}
          </Text>
          <View style={styles.imageContainer}>
            <FastImage
              key={item.image}
              style={[
                styles.image,
                { transform: [{ translateY: xmCarUIEle(50) }] }
              ]}
              source={{ uri: item.image }}
              resizeMode="cover"
            />
          </View>
        </View>
      </Touch>
    </View>
  )
}

export default AllCategoryItem

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    height: xmCarUIEle(176),
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
    flexDirection: 'column',
  },
  label: {
    fontSize: xmCarUIFont(32),
    fontWeight: '500',
    fontFamily: 'source_hans_medium',
    marginTop: xmCarUIEle(24),
    marginLeft: xmCarUIEle(24),
    marginRight: xmCarUIEle(24),
  },
  imageContainer: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingRight: xmCarUIEle(16),
  },
  image: {
    height: xmCarUIEle(168),
    width: xmCarUIEle(184),
  },
})
