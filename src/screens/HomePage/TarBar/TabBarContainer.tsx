import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  LayoutChangeEvent,
  LayoutRectangle,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
  Animated,
  PanResponder,
} from 'react-native'
import isEqual from 'lodash.isequal'
import useTabs from '../../../models/tabs'
import { TabItem } from '../../../types/tab'
import { xmCarUIEle } from '../../../utils/bigScreen'

type Props = {
  changeTab?: (index: number) => void
  tabScrollValue: number
  renderItem: (
    data: { item: TabItem; index: number },
    handleItemLayout: (arg: { index: number; data: LayoutRectangle }) => void,
  ) => React.ReactElement
  onIndicatorStyleGen?: (style: any) => void
  onScroll: () => void
  contentContainerStyle?: StyleProp<ViewStyle>
}

const TabBarContainer: React.FC<Props> = (props) => {
  const {
    onScroll,
    tabScrollValue,
    renderItem,
    onIndicatorStyleGen,
    contentContainerStyle,
  } = props

  const { tabs } = useTabs()

  const translateX = useRef(new Animated.Value(0)).current
  const offsetX = useRef(new Animated.Value(0)).current
  const [containerWidth, setContainerWidth] = useState<number>(0)
  const [contentWidth, setContentWidth] = useState<number>(0)
  const [tabBarReady, setTabBarReady] = useState(false)
  const [tabBarIndicatorStyle, setTabBarIndicatorStyle] = useState<null | any>({
    opacity: 0,
  })
  const [scrollMax, setScrollMax] = useState(0)
  const isTabChanging = useRef(false)
  const translateXValue = useRef(0)
  const offsetXValue = useRef(0)

  const tabBarItemLayoutData = useRef<{ [key: number]: LayoutRectangle }>({})

  const handleContentLayout = (event: LayoutChangeEvent) => {
    setContentWidth(event.nativeEvent.layout.width)
  }

  useEffect(() => {
    if (containerWidth && contentWidth) {
      const diff = containerWidth - contentWidth
      if (diff > 0) {
        setScrollMax(0)
      } else {
        setScrollMax(diff)
      }
    }
  }, [containerWidth, contentWidth])

  const canScroll = contentWidth > containerWidth

  const panResponder = useMemo(() => {
    return PanResponder.create({
      // 只有内容溢出时才允许滑动
      onStartShouldSetPanResponder: () => canScroll,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return canScroll && Math.abs(gestureState.dx) > 10
      },
      onPanResponderGrant: () => {
        if (isTabChanging.current) {
          translateX.setValue(translateXValue.current)
        }
        isTabChanging.current = false
        offsetX.setValue(translateXValue.current)
        offsetXValue.current = translateXValue.current
      },
      onPanResponderMove: (_, gestureState) => {
        const newValue = offsetXValue.current + gestureState.dx
        translateX.setValue(Math.min(0, Math.max(scrollMax, newValue)))
        translateXValue.current = Math.min(0, Math.max(scrollMax, newValue))
      },
      onPanResponderRelease: (_, gestureState) => {
        if (Math.abs(gestureState.vx) > 0.5) {
          Animated.decay(translateX, {
            velocity: gestureState.vx,
            deceleration: 0.998,
            useNativeDriver: true,
          }).start()
        }
        offsetX.setValue(translateXValue.current)
        offsetXValue.current = translateXValue.current
      },
    })
  }, [scrollMax, canScroll])

  useEffect(() => {
    if (!canScroll) {
      // 内容未溢出时，不需要设置 translateX
      return
    }
    // 停止当前动画，避免冲突
    translateX.stopAnimation(() => {
      const newValue = Math.floor(tabScrollValue * 10)
      isTabChanging.current = true
      translateX.setValue(newValue)
      translateXValue.current = newValue
    })
  }, [tabScrollValue, canScroll])

  const handleContainerLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width)
  }

  const setTabBarItemLayoutData = useCallback(
    ({ index, data }: { index: number; data: LayoutRectangle }) => {
      tabBarItemLayoutData.current[index] = data
      if (
        tabBarItemLayoutData.current &&
        Object.keys(tabBarItemLayoutData.current).length === tabs.length &&
        Object.keys(tabBarItemLayoutData.current).every(
          (i) => typeof i !== 'undefined',
        )
      ) {
        setTabBarReady(true)
      }
    },
    [tabs],
  )

  useEffect(() => {
    if (tabBarReady) {
      const input: number[] = []
      const translateXOutput: number[] = []
      const widthOutput: number[] = []
      const translateXInterpolateOutput: number[] = []
      const containerCenterX = containerWidth / 2
      Object.entries(tabBarItemLayoutData.current).forEach((layoutData) => {
        const _index = Number(layoutData[0])
        input[_index] = _index
        widthOutput[_index] = layoutData[1].width
        translateXOutput[_index] = layoutData[1].x
        translateXInterpolateOutput[_index] =
          containerCenterX >= layoutData[1].x
            ? 0
            : containerCenterX - layoutData[1].x
      })

      const translateXAnim = translateX.interpolate({
        inputRange: input,
        outputRange: translateXOutput,
        extrapolate: 'clamp',
      })

      const widthAnim = translateX.interpolate({
        inputRange: input,
        outputRange: widthOutput,
      })

      setTabBarIndicatorStyle({
        transform: [{ translateX: translateXAnim }],
        width: widthAnim,
      })

      if (typeof onIndicatorStyleGen === 'function') {
        onIndicatorStyleGen({
          transform: [{ translateX: translateXAnim }],
          width: widthAnim,
        })
      }
    }
  }, [tabBarReady, containerWidth, contentWidth, scrollMax])

  const renderTabBarItem = (tab: TabItem, index: number) => {
    return renderItem({ item: tab, index }, setTabBarItemLayoutData)
  }

  useEffect(() => {
    const listener = translateX.addListener(({ value }) => {
      translateXValue.current = value
      onScroll()
    })
    return () => translateX.removeListener(listener)
  }, [onScroll])

  return (
    <View
      onLayout={handleContainerLayout}
      style={styles.containerWrapper}
      {...panResponder.panHandlers}>
      <Animated.View
        onLayout={handleContentLayout}
        style={[
          styles.contentWrapper,
          contentContainerStyle,
          {
            transform: [
              {
                translateX: translateX,
              },
            ],
          },
        ]}>
        {tabs.map(renderTabBarItem)}
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  contentWrapper: {
    height: '100%',
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'nowrap', 
  },
  containerWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  tabBarIndicatorWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBarIndicator: {
    borderRadius: xmCarUIEle(1),
    width: xmCarUIEle(40),
    height: xmCarUIEle(4),
    backgroundColor: '#ff4444',
  },
})

export default React.memo(TabBarContainer, isEqual)
