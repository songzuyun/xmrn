import React from 'react'
import themes from '../theme'
import { ThemeStyle } from '../types/themeInfo'

export const ThemeContext = React.createContext<ThemeStyle>(themes.light)
