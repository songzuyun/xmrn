import { StackNavigationProp, StackScreenProps } from '@react-navigation/stack'

export type RootStackParamList = {
  Counter: undefined
  StaticCounter: undefined
}

export type RootNavigationProps = StackNavigationProp<RootStackParamList>
export type RootScreenProps<T> = StackScreenProps<RootStackParamList, T>
