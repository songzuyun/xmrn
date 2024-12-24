import { createContext } from 'react'
import { Appearance } from 'react-native'

const DarkModeContext = createContext<boolean>(
  Appearance.getColorScheme() === 'dark',
)

export default DarkModeContext
