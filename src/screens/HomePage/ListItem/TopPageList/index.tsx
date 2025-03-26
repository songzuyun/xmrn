import { View, StyleSheet } from 'react-native'
import React, { memo } from 'react'
import { xmCarUIHSpace, xmCarUIVSpace } from '../../../../utils/bigScreen'
import { LIST_MAX_LENGTH } from '../../../../constants'
import { TabContentTopPageList } from '../../../../types/tabContent'
import ModuleHeader from '../ModuleHeader'
import TopPageItem from './TopPageItem'
import { Toast } from '@xmly/rn-sdk'
import { TabItem } from '../../../../types/tab'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import isEqual from 'lodash.isequal'

type Props = {
  data: TabContentTopPageList
  tabData: TabItem
}

const TopPageList = ({ data, tabData }: Props) => {
  const handlePressHeader = () => {
    Toast.info('跳转到分类页')
    eventReport.channelPageSubCategoryAllClick({
      channelId: safetyToString(tabData.id),
      channelName: tabData.tab_name,
      album_sec_Classification: data.title,
    })
  }

  return (
    <View style={styles.container}>
      <ModuleHeader label={data.title} onPress={handlePressHeader} />
      <View style={styles.listWrapper}>
        {data.module_data?.tab_list
          ?.slice(0, LIST_MAX_LENGTH)
          ?.map((item, index) => {
            return (
              <TopPageItem
                key={index}
                item={item}
                index={index}
                tabData={tabData}
              />
            )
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
  },
})

export default memo(TopPageList, isEqual)
