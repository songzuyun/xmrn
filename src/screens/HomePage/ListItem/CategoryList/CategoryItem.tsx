import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { Touch, ViewExpoChecker } from '@xmly/rn-components'
import { Toast } from '@xmly/rn-sdk'
import {
  CategoryItemData,
  TabContentCategoryList,
} from '../../../../types/tabContent'
import CoverImage from '../../../../components/CoverImage'
import { xmUIEle, xmUIFont } from '../../../../utils/bigScreen'
import { TabItem, TabType } from '../../../../types/tab'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import { ModuleType } from '../../../../types/moduleType'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'

type Props = {
  item: CategoryItemData
  index: number
  tabData: TabItem
  parentData: TabContentCategoryList
}

const CategoryItem = ({ item, index, tabData, parentData }: Props) => {
  const handleJumpCategoryPage = () => {
    Toast.info('跳转到分类详情页')
    if (tabData.tab_type === TabType.Common) {
      eventReport.channelPageSubCategoryClick({
        channelId: safetyToString(tabData.id),
        channelName: safetyToString(tabData.tab_name),
        album_sec_Classification:
          parentData.module_type === ModuleType.MODULE_TYPE_TOP_PAGE
            ? item.display_name
            : item.name,
      })
    }
  }

  const renderImageInnerContent = () => (
    <View style={styles.labelWrapper}>
      <Text style={styles.label}>{item.display_name || item.name}</Text>
    </View>
  )

  const handleExpo = () => {
    if (tabData.tab_type === TabType.Common) {
      eventReport.channelPageSubCategoryExpo({
        channelId: safetyToString(tabData.id),
        channelName: safetyToString(tabData.tab_name),
        album_sec_Classification:
          parentData.module_type === ModuleType.MODULE_TYPE_TOP_PAGE
            ? item.display_name
            : item.name,
      })
    }
  }

  return (
    <ScrollAnalyticComp
      itemKey={`CategoryItem_${item.name}_${item.id ?? item.category_id}`}
      onShow={handleExpo}>
      <Touch activeOpacity={1} onPress={handleJumpCategoryPage}>
        <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
          <CoverImage
            withLineGradient={true}
            colors={[item.color_top, item.color_bottom]}
            renderImageInnerContent={renderImageInnerContent}
          />
        </View>
      </Touch>
    </ScrollAnalyticComp>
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
