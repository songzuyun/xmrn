import React, { memo, useContext } from 'react'
import MoreSettingsDialog from '../../screens/Dialog/MoreSettings'
import SkipSettingsDialog from '../../screens/Dialog/SkipSetting'
import SpeedDialog from '../../screens/Dialog/Speed'
import ChannelListDialog from '../../screens/Dialog/AIChannelPartListDialog'
import UnsubscribeConfirmDialog from '../../screens/Dialog/AIChannelUnsubscribeDialog'
import { ThemeContext } from '../../context/themeContext'
import DarkModeContext from '../../context/darkModeContext'
/**
 * 统一管理所有弹窗组件
 * 包含:
 * 1. 更多设置弹窗
 * 2. 跳过设置弹窗
 * 3. 频道列表弹窗
 * 
 */
const Dialog = () => {
  return (
    <>
      <MoreSettingsDialog />
      <SkipSettingsDialog />
      <SpeedDialog />
      <ChannelListDialog />
      <UnsubscribeConfirmDialog />
    </>
  )
}

export default memo(Dialog)
