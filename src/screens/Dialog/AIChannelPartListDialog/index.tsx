import React, { memo } from 'react'
import MoreSettingsDialog from '../MoreSettings'
import SkipSettingsDialog from '../SkipSetting'
import SpeedDialog from '../Speed'
import ChannelListDialog from './ChannelListDialog'
import UnsubscribeConfirmDialog from '../AIChannelUnsubscribeDialog'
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
      <ChannelListDialog visible={false} onClose={() => {}} items={[]} />
      <UnsubscribeConfirmDialog />
    </>
  )
}

export default memo(Dialog)
