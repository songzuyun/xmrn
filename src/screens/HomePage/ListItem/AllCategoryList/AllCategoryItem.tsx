import { StyleSheet, View } from 'react-native'
import React, { useContext } from 'react'
import { AllCategoryItemData } from '../../../../types/tabContent'
import { xmCarUIEle, xmCarUIFont, xmCarUIVSpace } from '../../../../utils/bigScreen'
import { ALL_CATEGORY_LIST_LENGTH_ONE_LINE } from '../../../../constants'
import { FastImage, Touch } from '@xmly/rn-components'
import { ThemeContext } from '../../../../context/themeContext'
import { Toast } from '@xmly/rn-sdk'
import eventReport from '../../../../eventReport'
import eventNewReport from '../../../../eventReport/eventNewReport'
import { safetyToString } from '@xmly/rn-utils'
import { useNavigation } from '@react-navigation/native'
import { RootNavigationProps } from '../../../../routes/type'
import GlobalText from '../../../../components/GlobalText'

type Props = {
  item: AllCategoryItemData
  index: number
  width: number
  margin: number
  itemsPerRow?: number
  totalItems?: number
}

const AllCategoryItem = ({ item, index, width, margin, itemsPerRow = 4, totalItems = 0 }: Props) => {
  const theme = useContext(ThemeContext)
  const navigation = useNavigation<RootNavigationProps>()
  console.log('item', JSON.stringify(item))

  // 计算图片的最大宽度 - 184与容器宽度-64的最小值
  const imageMaxWidth = Math.min(xmCarUIEle(184), width - xmCarUIEle(64));

  const handleJumpCategoryPage = () => {
    if (item.type === 2) {
      navigation.navigate('RadioListPage', {
        categoryName: item.title,
        categoryType: item.type,
      })
      return
    }
    // 跳转到分类详情页面
    navigation.navigate('CategoryListPage', {
      categoryId: item.id,
      categoryName: item.title,
    })
    // eventReport.allCategoryClick({
    //   tabType: safetyToString(item.id),
    //   tabname: item.title,
    // })
    eventNewReport.allCategoryClick({ buttonName: item.title })
  }

  // 计算当前元素是否在最后一行
  const isLastRow = () => {
    if (totalItems === 0) return false;

    // 计算总行数
    const totalRows = Math.ceil(totalItems / itemsPerRow);
    // 计算当前元素在第几行
    const currentRow = Math.floor(index / itemsPerRow) + 1;

    // 如果当前行是最后一行，则返回true
    return currentRow === totalRows;
  }

  return (
    <View
      style={[
        { width },
        (index + 1) % itemsPerRow !== 0 ? { marginRight: margin } : null,
        !isLastRow() ? { marginBottom: margin } : null
      ]}>
      <Touch activeOpacity={1} onPress={handleJumpCategoryPage}>
        <View
          style={[
            styles.container,
            { backgroundColor: theme.all_category_item_bg_color }
          ]}>
          <GlobalText
            style={[
              styles.label,
              { color: theme.titleColor }
            ]}
            numberOfLines={1}
            ellipsizeMode="tail">
            {item.title}
          </GlobalText>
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
    fontFamily: 'PingFang SC',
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
