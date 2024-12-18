import { StyleSheet, View } from 'react-native'
import React from 'react'
import ModuleHeader from '../ModuleHeader'
import { TabContentRankList } from '../../../../types/tabContent'
import RankItem from './RankItem'
import { xmUIHSpace } from '../../../../utils/bigScreen'

type Props = {
  data: TabContentRankList
}

const RankList = ({ data }: Props) => {
  console.log({ data })
  const list = data.module_data.rank_list
  return (
    <View style={styles.container}>
      <ModuleHeader label={data.title} />
      <View style={styles.listWrapper}>
        {list.map((item, index) => {
          return <RankItem key={index} item={item} />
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
    justifyContent: 'space-around',
    marginHorizontal: xmUIHSpace(52),
  },
})

export default RankList
