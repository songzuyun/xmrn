import { View, Text } from 'react-native'
import React from 'react'
import ModuleHeader from '../ModuleHeader'

type Props = {
  data: any
}

const AlbumList = (props: Props) => {
  return (
    <View>
      <ModuleHeader label={'听过「晚安妈妈原创童话」的人也在听'} />
      <Text>AlbumList</Text>
    </View>
  )
}

export default AlbumList
