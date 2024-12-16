import { DarkTheme, DefaultTheme } from '@react-navigation/native'

const Theme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
  },
}

export default Theme
