import React from 'react'
import Animated from 'react-native-reanimated'

const ContentTabContextNoEffect = React.createContext<{
  mainTabScrollValue: Animated.Value<number>
}>(null!)

export default ContentTabContextNoEffect
