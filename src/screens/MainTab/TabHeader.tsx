import { View, Text } from 'react-native'
import React from 'react'

type Props = {
  tabs: string[]
}

const TabHeader = ({ tabs }: Props) => {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
      {tabs.map((tab, index) => {
        return (
          <View key={index}>
            <Text>{tab}</Text>
          </View>
        )
      })}
    </View>
  )
}

export default TabHeader
