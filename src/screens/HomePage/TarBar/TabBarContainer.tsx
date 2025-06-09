import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  LayoutChangeEvent,
  LayoutRectangle,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native'
import {
  PanGestureHandler,
  State as GestureState,
} from 'react-native-gesture-handler'
import Animated, {
  add,
  and,
  call,
  Clock,
  clockRunning,
  cond,
  eq,
  Extrapolate,
  floor,
  interpolate,
  multiply,
  neq,
  onChange,
  set,
  stopClock,
  useCode,
  useValue,
} from 'react-native-reanimated'
import isEqual from 'lodash.isequal'
import decay from '../../../utils/animations/decay'
import clamp from '../../../utils/animations/clamp'
import useTabs from '../../../models/tabs'
import { TabItem } from '../../../types/tab'
import { xmCarUIEle } from '../../../utils/bigScreen'

type Props = {
  changeTab?: (index: number) => void
  tabScrollValue: Animated.Value<number>
  renderItem: (
    data: { item: TabItem; index: number },
    handleItemLayout: (arg: { index: number; data: LayoutRectangle }) => void,
  ) => JSX.Element
  onIndicatorStyleGen?: (style: any) => void
  onScroll: () => void
  contentContainerStyle?: StyleProp<Animated.AnimateStyle<ViewStyle>>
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

  const translateX = useValue<number>(0)
  const offsetX = useValue<number>(0)
  const gestureX = useValue<number>(0)
  const velocityX = useValue<number>(0)
  const gestureState = useValue(GestureState.UNDETERMINED)
  const [containerWidth, setContainerWidth] = useState<number>(0)
  const [contentWidth, setContentWidth] = useState<number>(0)
  const [tabBarReady, setTabBarReady] = useState(false)
  const [tabBarIndicatorStyle, setTabBarIndicatorStyle] = useState<null | any>({
    opacity: 0,
  })
  const [translateXInterpolate, setTranslateXInterpolate] = useState<
    null | any
  >(useValue(0))

  const shouldDecay = useValue<0 | 1>(0)
  const decayClock = useMemo(() => new Clock(), [])
  const tabChanging = useValue<0 | 1>(0)
  const [scrollMax, setScrollMax] = useState(0)

  const tabBarItemLayoutData = useRef<{ [key: number]: LayoutRectangle }>({})
  const decayValue = clamp(
    decay({
      clock: decayClock,
      from: translateX,
      velocity: velocityX,
      deceleration: 0.998,
    }),
    scrollMax,
    0,
  )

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

  const handleGestureEvent = Animated.event([
    {
      nativeEvent: {
        translationX: gestureX,
        velocityX: velocityX,
        state: gestureState,
      },
    },
  ])

  useCode(() => {
    return [
      onChange(
        [floor(multiply(tabScrollValue, 10))],
        [
          set(shouldDecay, 0),
          cond(neq(velocityX, 0), set(velocityX, 0)),
          set(tabChanging, 1),
        ],
      ),
    ]
  }, [translateXInterpolate, scrollMax])

  useCode(() => {
    return [
      cond(eq(gestureState, GestureState.BEGAN), [
        cond(tabChanging, set(translateX, translateXInterpolate)),
        set(tabChanging, 0),
        set(offsetX, translateX),
      ]),
    ]
  }, [translateXInterpolate, scrollMax])

  useCode(() => {
    return [
      cond(
        [eq(gestureState, GestureState.BEGAN)],
        [
          set(velocityX, 0),
          cond(clockRunning(decayClock), stopClock(decayClock)),
        ],
      ),
      cond(
        [eq(gestureState, GestureState.END)],
        [
          cond(
            and(shouldDecay, neq(velocityX, 0)),
            set(translateX, decayValue),
          ),
          set(offsetX, translateX),
        ],
      ),
      cond(
        [eq(gestureState, GestureState.ACTIVE)],
        [
          cond(clockRunning(decayClock), stopClock(decayClock)),
          set(shouldDecay, 1),
          set(translateX, clamp(add(offsetX, gestureX), scrollMax, 0)),
        ],
      ),
    ]
  }, [containerWidth, contentWidth, scrollMax])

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
      setTabBarIndicatorStyle({
        transform: [
          {
            translateX: interpolate(tabScrollValue, {
              inputRange: input,
              outputRange: translateXOutput,
              extrapolate: Extrapolate.CLAMP,
            }),
          },
        ],
        width: interpolate(tabScrollValue, {
          inputRange: input,
          outputRange: widthOutput,
        }),
      })

      setTranslateXInterpolate(
        clamp(
          interpolate(tabScrollValue, {
            inputRange: input,
            outputRange: translateXInterpolateOutput,
          }),
          scrollMax,
          0,
        ),
      )
      if (typeof onIndicatorStyleGen === 'function') {
        onIndicatorStyleGen({
          transform: [
            {
              translateX: interpolate(tabScrollValue, {
                inputRange: input,
                outputRange: translateXOutput,
                extrapolate: Extrapolate.CLAMP,
              }),
            },
          ],
          width: interpolate(tabScrollValue, {
            inputRange: input,
            outputRange: widthOutput,
          }),
        })
      }
    }
  }, [tabBarReady, containerWidth, contentWidth, scrollMax])

  const renderTabBarItem = (tab: TabItem, index: number) => {
    return renderItem({ item: tab, index }, setTabBarItemLayoutData)
  }

  const _translateX = useMemo(
    () => cond(tabChanging, translateXInterpolate, translateX),
    [tabChanging, translateXInterpolate, translateX],
  )

  useCode(() => {
    return [
      call([_translateX], ([_translateX]) => {
        onScroll()
      }),
    ]
  }, [onScroll])

  return (
    <>
      <PanGestureHandler
        onGestureEvent={handleGestureEvent}
        onHandlerStateChange={handleGestureEvent}
        minDist={10}
        failOffsetY={[-10, 10]}>
        <Animated.View
          onLayout={handleContainerLayout}
          collapsable={false}
          style={styles.containerWrapper}>
          <Animated.View
            onLayout={handleContentLayout}
            collapsable={false}
            style={[
              styles.contentWrapper,
              contentContainerStyle,
              {
                transform: [
                  {
                    translateX: _translateX,
                  },
                ],
              },
            ]}>
            {tabs.map(renderTabBarItem)}
          </Animated.View>
          {/* 选中条暂时注释掉
          <Animated.View
            style={[
              styles.contentWrapper,
              {
                transform: [
                  {
                    translateX: _translateX,
                  },
                ],
              },
            ]}>
            <Animated.View
              style={[styles.tabBarIndicatorWrapper, tabBarIndicatorStyle]}>
              <View style={styles.tabBarIndicator} />
            </Animated.View>
          </Animated.View>
          */}
        </Animated.View>
      </PanGestureHandler>
    </>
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
