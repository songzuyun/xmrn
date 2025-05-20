import React, { useEffect, useState } from 'react';
import { ComponentMapPlayerPage, getDynamicPageComponent } from '../../components';
import { useChannel } from '../../context/ChannelContext';

/**
 * 动态播放页面
 * 这个组件会根据当前渠道加载对应的PlayerPage
 */
const DynamicPlayerPage = (props: any) => {
  // 直接获取当前channel
  const { channel } = useChannel();
  
  // 添加日志，帮助调试
  console.log('DynamicPlayerPage - 当前channel:', channel);
  
  // 获取对应渠道的播放页面组件
  const PlayerPage = getDynamicPageComponent(ComponentMapPlayerPage);
  
  // 再次打印日志，确认获取到的是正确的组件
  console.log('DynamicPlayerPage - 加载的PlayerPage组件:', PlayerPage ? '成功' : '失败');
  
  // 如果没有获取到组件，显示一个错误信息
  if (!PlayerPage) {
    return (
      <div style={{ padding: 20 }}>
        <h2>错误：无法加载播放页面组件</h2>
        <p>当前渠道: {channel || '默认'}</p>
      </div>
    );
  }
  
  // 渲染加载的播放页面组件，传递所有props
  return <PlayerPage {...props} />;
};

export default DynamicPlayerPage; 