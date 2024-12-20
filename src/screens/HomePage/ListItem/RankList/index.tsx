import { StyleSheet, View } from 'react-native'
import React from 'react'
import ModuleHeader from '../ModuleHeader'
import { TabContentRankList } from '../../../../types/tabContent'
import RankItem from './RankItem'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import { LIST_MAX_LENGTH } from '../../../../constants'

type Props = {
  data: TabContentRankList
}

const RankList = ({ data }: Props) => {
  console.log('🦄rank data', data.module_data)
  return (
    <View style={styles.container}>
      <ModuleHeader label={data.title} />
      <View style={styles.listWrapper}>
        {data.module_data.rank_list
          .slice(0, LIST_MAX_LENGTH)
          ?.map((item, index) => {
            return <RankItem key={index} item={item} index={index} />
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

export default RankList
