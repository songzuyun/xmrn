import { View } from 'react-native'
import React from 'react'
import { TabContentIPList } from '../../../../types/tabContent'
import { StyleSheet } from 'react-native'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import ModuleHeader from '../ModuleHeader'
import { LIST_MAX_LENGTH } from '../../../../constants'
import IPItem from './IPItem'

type Props = {
  data: TabContentIPList
}

const IPList = ({ data }: Props) => {
  return (
    <View style={styles.container}>
      <ModuleHeader label={data.title} />
      <View style={styles.listWrapper}>
        {data.module_data.ip_list
          ?.slice(0, LIST_MAX_LENGTH)
          .map((item, index) => {
            return <IPItem key={index} item={item} index={index} />
          })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrapper: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginHorizontal: xmUIHSpace(52),
    marginBottom: xmUIVSpace(60),
  },
})

export default IPList
