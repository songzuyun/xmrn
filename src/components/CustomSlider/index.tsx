import React, { useRef } from 'react'
import { View, StyleSheet, ViewStyle, TouchableWithoutFeedback, LayoutChangeEvent } from 'react-native'
import { Slider } from '@miblanchard/react-native-slider'
import { xmCarUIEle } from '../../utils/bigScreen'
interface CustomSliderProps {
  value: number
  minimumValue?: number
  maximumValue?: number
  step?: number
  minimumTrackTintColor?: string
  maximumTrackTintColor?: string
  thumbTintColor?: string
  onValueChange?: (value: number | number[]) => void
  onSlidingStart?: () => void
  onSlidingComplete?: () => void
  style?: ViewStyle
  trackStyle?: {
    height?: number
    borderRadius?: number
    backgroundColor?: string
  }
  thumbStyle?: ViewStyle
  disabled?: boolean
}

const CustomSlider: React.FC<CustomSliderProps> = ({
  value,
  minimumValue = 0,
  maximumValue = 1,
  step = 0,
  minimumTrackTintColor = '#FF5100',
  maximumTrackTintColor = '#EEEEEE',
  thumbTintColor = '#FFFFFF',
  onValueChange,
  onSlidingStart,
  onSlidingComplete,
  style,
  trackStyle = {},
  thumbStyle,
  disabled = false,
}) => {
  const sliderRef = useRef<View>(null)
  const trackWidth = useRef(0)

  const {
    height = xmCarUIEle(8),
    borderRadius = xmCarUIEle(4),
    backgroundColor = maximumTrackTintColor,
  } = trackStyle

  const handleLayout = (event: LayoutChangeEvent) => {
    trackWidth.current = event.nativeEvent.layout.width
  }

  const handlePress = (event: any) => {
    if (disabled || !trackWidth.current) return

    const { locationX } = event.nativeEvent
    const percentage = locationX / trackWidth.current
    const range = maximumValue - minimumValue
    const newValue = minimumValue + (percentage * range)
    const steppedValue = step ? Math.round(newValue / step) * step : newValue
    const clampedValue = Math.min(Math.max(steppedValue, minimumValue), maximumValue)

    if (onValueChange) {
      onValueChange(clampedValue)
    }
  }

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <View
        ref={sliderRef}
        style={[styles.container, style]}
        onLayout={handleLayout}
      >
        <Slider
          value={value}
          minimumValue={minimumValue}
          maximumValue={maximumValue}
          step={step}
          minimumTrackTintColor={minimumTrackTintColor}
          maximumTrackTintColor={backgroundColor}
          thumbTintColor={thumbTintColor}
          onValueChange={onValueChange}
          onSlidingStart={onSlidingStart}
          onSlidingComplete={onSlidingComplete}
          disabled={disabled}
          trackStyle={{
            ...styles.track,
            height,
            borderRadius,
          }}
          thumbStyle={{
            ...styles.thumb,
            ...thumbStyle,
          }}
        />
      </View>
    </TouchableWithoutFeedback>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginHorizontal: xmCarUIEle(10),
  },
  track: {
    height: xmCarUIEle(8),
    borderRadius: xmCarUIEle(4),
  },
  thumb: {
    width: xmCarUIEle(24),
    height: xmCarUIEle(24),
    borderRadius: xmCarUIEle(12),
  },
})

export default CustomSlider 