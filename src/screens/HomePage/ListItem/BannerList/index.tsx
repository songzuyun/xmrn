import { View, StyleSheet } from 'react-native'
import React from 'react'
import { TabContentBannerList } from '../../../../types/tabContent'
import { xmUIHSpace, xmUIVSpace } from '../../../../utils/bigScreen'
import BannerItem from './BannerItem'
import { BANNER_MAX_LENGTH } from '../../../../constants'

type Props = {
  data: TabContentBannerList
}

const BannerList = ({ data }: Props) => {
  return (
    <View style={styles.container}>
      <View style={styles.listWrapper}>
        {data.module_data.card_list
          ?.slice(0, BANNER_MAX_LENGTH)
          .map((item, index) => {
            return <BannerItem key={index} item={item} index={index} />
          })}
      </View>
    </View>
  )
}

export default BannerList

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
