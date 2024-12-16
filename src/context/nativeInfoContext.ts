import React from 'react'
import { NativeInfo } from '../types/nativeInfo'

export const NativeInfoContext = React.createContext<NativeInfo>(
  {} as NativeInfo,
)
