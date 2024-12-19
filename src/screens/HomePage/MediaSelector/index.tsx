import { Text, View } from 'react-native'
import React from 'react'
import { MediaSelectorMarginL, MediaSelectorWidth } from '../../../constants'
import { xmUIEle, xmUIHSpace } from '../../../utils/bigScreen'

type Props = {}

const MediaSelector = ({}: Props) => {
  return (
    <View
      style={{
        width: xmUIEle(MediaSelectorWidth),
        height: xmUIEle(52),
        marginLeft: xmUIHSpace(MediaSelectorMarginL),
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'red',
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
