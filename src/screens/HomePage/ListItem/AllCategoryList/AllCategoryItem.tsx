import { StyleSheet, Text, View, NativeModules } from 'react-native'
import React, { useContext } from 'react'
import { AllCategoryItemData } from '../../../../types/tabContent'
import { xmUIEle, xmUIFont, xmUIVSpace } from '../../../../utils/bigScreen'
import { ALL_CATEGORY_LIST_LENGTH_ONE_LINE } from '../../../../constants'
import { FastImage, Touch } from '@xmly/rn-components'
import { ThemeContext } from '../../../../context/themeContext'
import { Toast } from '@xmly/rn-sdk'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'

type Props = {
  item: AllCategoryItemData
  index: number
}

const AllCategoryItem = ({ item, index }: Props) => {
  const theme = useContext(ThemeContext)

  const handleJumpCategoryPage = () => {
    // 跳转到原生分类页面
    NativeModules.Page.start(`tingcar://open?msg_type=category_single&category_id=${item.id}&category_name=${item.title}`)
    eventReport.allCategoryClick({
      tabType: safetyToString(item.id),
      tabname: item.title,
    })
  }

  return (
    <Touch activeOpacity={1} onPress={handleJumpCategoryPage}>
      <View
        style={[
          styles.container,
          index % ALL_CATEGORY_LIST_LENGTH_ONE_LINE === 0
            ? { marginLeft: 0 }
            : { marginLeft: xmUIEle(32) },
          { backgroundColor: theme.all_category_item_bg_color },
        ]}>
        <FastImage
          key={item.image}
          style={styles.icon}
          source={{ uri: item.image }}
        />
        <Text
          style={[
            styles.label,
            { color: theme.all_category_item_label_color },
          ]}>
          {item.title}
        </Text>
      </View>
    </Touch>
  )
}

export default AllCategoryItem

const styles = StyleSheet.create({
  container: {
    width: xmUIEle(337),
    height: xmUIEle(160),
    borderRadius: xmUIEle(17),
    overflow: 'hidden',
    backgroundColor: '#EDF0F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: xmUIVSpace(46),
  },
  icon: {
    width: xmUIEle(75),
    height: xmUIEle(75),
    marginBottom: xmUIVSpace(15),
  },
  label: {
    fontSize: xmUIFont(22.6),
    fontWeight: '500',
    fontFamily: 'HarmonyOS_Sans_SC',
    color: '#373F45',
    textAlign: 'center',
  },
})
