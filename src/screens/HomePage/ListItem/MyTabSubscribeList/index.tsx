import { StyleSheet, View } from 'react-native'
import React from 'react'
import { TabContentSubscribeList } from '../../../../types/tabContent'
import ModuleHeader from '../ModuleHeader'
import { xmUIEle, xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'

type Props = {
  data: TabContentSubscribeList
}

const MyTabSubscribeList = (props: Props) => {
  return (
    <View style={styles.container}>
      <ModuleHeader label='我的订阅' />
      <View style={styles.listWrapper}></View>
    </View>
  )
}

export default MyTabSubscribeList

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
