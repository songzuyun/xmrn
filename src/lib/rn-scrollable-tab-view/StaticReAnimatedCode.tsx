import React, { Component } from 'react'
import Animated from 'react-native-reanimated'

class StaticReAnimatedCode extends Component<{ exec: Animated.Node<number> }> {
  render() {
    return <Animated.Code exec={this.props.exec} />
  }

  shouldComponentUpdate() {
    return false
  }
}

export default StaticReAnimatedCode
