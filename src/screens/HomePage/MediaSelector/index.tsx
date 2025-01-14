import { Text, View } from 'react-native'
import React from 'react'
import { MediaSelectorMarginL, MediaSelectorWidth } from '../../../constants'
import { xmUIEle, xmUIHSpace } from '../../../utils/bigScreen'
import { Touch } from '@xmly/rn-components'

type Props = {}

const MediaSelector = ({}: Props) => {
  const handlePress = () => {}
  return (
    <Touch onPress={handlePress}>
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
    </Touch>
  )
}

export default MediaSelector
