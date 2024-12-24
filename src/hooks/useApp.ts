import { useContext } from 'react'
import DarkModeContext from '../context/darkModeContext'
import NativeInfoContext from '../context/nativeInfoContext'
import { UserInfoContext } from '../context/userInfoContext'

export default function () {
  const isDarkMode = useContext(DarkModeContext)
  const nativeInfo = useContext(NativeInfoContext)
  const userInfo = useContext(UserInfoContext)

  return {
    isDarkMode,
    nativeInfo,
    userInfo,
  }
}
