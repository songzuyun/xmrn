import { View, Text } from 'react-native'
import React from 'react'
import TabHeader from './TabHeader'
import TabContent from './TabContent'

type Props = {}

const tabs = ['Recommend', 'Business', 'Vip', 'Kid']

const MainTab = (props: Props) => {
  return (
    <View style={{ flex: 1, borderColor: 'red', borderWidth: 10 }}>
      <TabHeader tabs={tabs} />
      <TabContent />
    </View>
  )
}

export default MainTab
