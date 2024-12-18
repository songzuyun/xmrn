import { Text, View } from 'react-native'
import React from 'react'
import { MediaSelectorWidth } from '../../../constants'
import { xmUIEle } from '../../../utils/bigScreen'

type Props = {}

const MediaSelector = ({}: Props) => {
  return (
    <View
      style={{
        width: xmUIEle(MediaSelectorWidth),
        height: xmUIEle(52),
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text
        style={{
          fontSize: xmUIEle(18),
        }}>
        MediaSelector
      </Text>
    </View>
  )
}

export default MediaSelector
