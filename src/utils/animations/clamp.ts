import Animated, { min as min2, max as max2 } from 'react-native-reanimated'

const clamp = (
  value: Animated.Adaptable<number>,
  lowerBound: Animated.Adaptable<number>,
  upperBound: Animated.Adaptable<number>,
): Animated.Node<number> => min2(max2(lowerBound, value), upperBound)

export default clamp
