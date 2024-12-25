import React from 'react'
import { xmUIEle } from '../utils/bigScreen'

export type PlayBarHeightContextType = number

export const PlayBarHeightContext =
  React.createContext<PlayBarHeightContextType>(xmUIEle(208))
