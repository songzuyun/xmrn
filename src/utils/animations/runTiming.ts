import Animated, {
  block,
  Clock,
  clockRunning,
  cond,
  not,
  set,
  Value,
  timing as reTiming,
  add,
} from 'react-native-reanimated'
import { TimingAnimation, TimingParams } from './reanimatedUtilsType'
import { animate } from './reanimatedUtils'

export const runTiming = (params: TimingParams) => {
  const { clock, easing, duration, from, to } = {
    clock: new Clock(),
    duration: 250,
    from: 0,
    to: 1,
    easing: (v: Animated.Adaptable<number>) => add(v, 0),
    ...params,
  }

  const state: Animated.TimingState = {
    finished: new Value(0),
    position: new Value(0),
    time: new Value(0),
    frameTime: new Value(0),
  }

  const config = {
    toValue: new Value(0),
    duration,
    easing,
  }

  return block([
    cond(not(clockRunning(clock)), [
      set(config.toValue, to),
      set(state.frameTime, 0),
    ]),
    animate<TimingAnimation>({
      clock,
      fn: reTiming,
      state,
      config,
      from,
    }),
  ])
}
