import React from 'react'
import { NativeInfo } from '../types/nativeInfo'

const NativeInfoContext = React.createContext<NativeInfo>({} as NativeInfo)
export default NativeInfoContext
