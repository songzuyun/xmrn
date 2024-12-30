import { NativeModules, StyleSheet, View } from 'react-native'
import React from 'react'
import { BannerItemData } from '../../../../types/tabContent'
import { xmUIEle } from '../../../../utils/bigScreen'
import { FastImage, Touch } from '@xmly/rn-components'

type Props = {
  item: BannerItemData
  index: number
}

const BannerItem = ({ item, index }: Props) => {
  const handlePressJump = () => {
    console.log(111, item.card?.card_segment_list[0]?.router)

    if (item.card?.card_segment_list[0]?.router) {
      NativeModules.Page.start(item.card?.card_segment_list[0]?.router)
    }
  }
  if (item.card?.card_segment_list[0]?.middle_cover) {
    return (
      <Touch activeOpacity={1} onPress={handlePressJump}>
        <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
          <FastImage
            style={styles.cardCover}
            source={{ uri: item.card?.card_segment_list[0]?.middle_cover }}
            imgWidth={xmUIEle(587)}
            imgHeight={xmUIEle(249)}
          />
        </View>
      </Touch>
    )
  } else {
    return null
  }
}

export default BannerItem

const styles = StyleSheet.create({
  container: {
    width: xmUIEle(587),
    height: xmUIEle(249),
    borderRadius: xmUIEle(16),
    overflow: 'hidden',
    marginLeft: xmUIEle(27),
  },
  cardCover: {
    width: xmUIEle(587),
    height: xmUIEle(249),
  },
})
