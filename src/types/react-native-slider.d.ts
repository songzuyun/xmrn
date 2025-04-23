declare module 'react-native-slider' {
  import { ViewStyle } from 'react-native'
  
  interface SliderProps {
    value?: number
    minimumValue?: number
    maximumValue?: number
    step?: number
    minimumTrackTintColor?: string
    maximumTrackTintColor?: string
    thumbTintColor?: string
    onValueChange?: (value: number) => void
    onSlidingStart?: () => void
    onSlidingComplete?: () => void
    style?: ViewStyle
    trackStyle?: ViewStyle
    thumbStyle?: ViewStyle
    disabled?: boolean
  }

  const Slider: React.FC<SliderProps>
  export default Slider
} 