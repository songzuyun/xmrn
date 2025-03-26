import React from 'react'
import { xmCarUIEle } from '../utils/bigScreen'

export type PlayBarHeightContextType = number

export const PlayBarHeightContext =
  React.createContext<PlayBarHeightContextType>(xmCarUIEle(208))
