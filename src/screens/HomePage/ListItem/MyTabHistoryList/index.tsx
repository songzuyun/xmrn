import { StyleSheet, View } from 'react-native'
import React from 'react'
import { TabContentHistoryList } from '../../../../types/tabContent'
import { xmUIEle, xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import ModuleHeader from '../ModuleHeader'

type Props = {
  data: TabContentHistoryList
}

const MyTabHistoryList = (props: Props) => {
  return (
    <View style={styles.container}>
      <ModuleHeader label='我的历史' />
      <View style={styles.listWrapper}></View>
    </View>
  )
}

export default MyTabHistoryList

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrapper: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginHorizontal: xmUIHSpace(52),
    marginBottom: xmUIVSpace(60),
    minHeight: xmUIEle(268),
  },
})
