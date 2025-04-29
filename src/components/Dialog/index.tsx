import React, { memo } from 'react'
import MoreSettingsDialog from '../../screens/Dialog/MoreSettings'
import SkipSettingsDialog from '../../screens/Dialog/SkipSetting'
import SpeedDialog from '../../screens/Dialog/Speed'
/**
 * 统一管理所有弹窗组件
 * 包含:
 * 1. 更多设置弹窗
 * 2. 跳过设置弹窗
 * 
 */
const Dialog = () => {
  return (
    <>
      <MoreSettingsDialog />
      <SkipSettingsDialog />
      <SpeedDialog />
    </>
  )
}

export default memo(Dialog)
