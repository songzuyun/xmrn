declare module '@miblanchard/react-native-slider' {
  import { ComponentClass } from 'react';
  import { ViewStyle } from 'react-native';

  interface SliderProps {
    value?: number;
    minimumValue?: number;
    maximumValue?: number;
    step?: number;
    minimumTrackTintColor?: string;
    maximumTrackTintColor?: string;
    thumbTintColor?: string;
    onValueChange?: (value: number) => void;
    onSlidingStart?: () => void;
    onSlidingComplete?: () => void;
    style?: ViewStyle;
    trackStyle?: ViewStyle;
    thumbStyle?: ViewStyle;
    disabled?: boolean;
  }

  const Slider: ComponentClass<SliderProps>;
  export default Slider;
} 