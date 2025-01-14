import { StackNavigationProp, StackScreenProps } from '@react-navigation/stack'

// 页面跳转参数
export type RootStackParamList = {
  HomePage: undefined
  AlbumListPage: undefined
}

export type RootNavigationProps = StackNavigationProp<RootStackParamList>

export type RootScreenProps<T> = StackScreenProps<RootStackParamList, T>
