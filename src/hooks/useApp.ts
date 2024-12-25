import { useContext } from 'react'
import DarkModeContext from '../context/darkModeContext'
import NativeInfoContext from '../context/nativeInfoContext'
import { UserInfoContext } from '../context/userInfoContext'
import { PlayBarHeightContext } from '../context/playBarHeightContext'

export default function () {
  const isDarkMode = useContext(DarkModeContext)
  const nativeInfo = useContext(NativeInfoContext)
  const userInfo = useContext(UserInfoContext)
  const playBarHeight = useContext(PlayBarHeightContext)

  return {
    isDarkMode,
    nativeInfo,
    userInfo,
    playBarHeight,
  }
}
