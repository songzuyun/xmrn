import { StyleSheet, View } from 'react-native'
import React, { memo } from 'react'
import { Touch } from '@xmly/rn-components'
import { Toast } from '@xmly/rn-sdk'
import { ChildCategoryItemData } from '../../../../types/tabContent'
import CoverImage from '../../../../components/CoverImage'
import { xmCarUIEle, xmCarUIFont } from '../../../../utils/bigScreen'
import { TabItem, TabType } from '../../../../types/tab'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import { ScrollAnalyticComp } from '@xmly/react-native-page-analytics'
import isEqual from 'lodash.isequal'
import GlobalText from '../../../../components/GlobalText'

type Props = {
  item: ChildCategoryItemData
  index: number
  tabData: TabItem
}

const ChildCategoryItem = ({ item, index, tabData }: Props) => {
  const handleJumpCategoryPage = () => {
    Toast.info('跳转到分类详情页')
    if (tabData.tab_type === TabType.Common) {
      eventReport.channelPageSubCategoryClick({
        channelId: safetyToString(tabData.id),
        channelName: safetyToString(tabData.tab_name),
        album_sec_Classification: item.category_name,
      })
    }
  }

  const renderImageInnerContent = () => (
    <View style={styles.labelWrapper}>
      <GlobalText style={styles.label}>{item.category_name}</GlobalText>
    </View>
  )

  const handleExpo = () => {
    if (tabData.tab_type === TabType.Common) {
      eventReport.channelPageSubCategoryExpo({
        channelId: safetyToString(tabData.id),
        channelName: safetyToString(tabData.tab_name),
        album_sec_Classification: item.category_name,
      })
    }
  }

  return (
    <ScrollAnalyticComp
      itemKey={`ChildCategoryItem_${item.category_name}_${item.id}`}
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

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginLeft: xmCarUIEle(28.5),
  },
  labelWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  label: {
    fontSize: xmCarUIFont(30),
    color: '#fff',
    textAlign: 'center',
  },
})

export default memo(ChildCategoryItem, isEqual)
