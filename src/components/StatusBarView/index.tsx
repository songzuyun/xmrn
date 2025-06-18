import React, { useEffect, useState } from 'react';
import { View, StyleSheet, NativeModules } from 'react-native';
import NativeActivityConfig from '../../specs/NativeActivityConfig';
import { xmCarUIVSpace } from '../../utils/bigScreen'
import NativeLog from '../../specs/NativeLog';
/**
 * 状态栏View组件
 * 宽度填满，高度为系统状态栏高度
 */
const StatusBarView: React.FC = () => {
  const [status_bar_height, set_status_bar_height] = useState(0);

  useEffect(() => {
    const get_system_bar_height = async () => {
      try {
        const system_bar_height = await NativeActivityConfig.getSystemBarHeight();
        NativeLog.d("ai_player_page", "状态栏高度：" + system_bar_height.statusBarHeight);
        if (system_bar_height.statusBarHeight > 0) {
          set_status_bar_height(system_bar_height.statusBarHeight - xmCarUIVSpace(34));
        } else {
          set_status_bar_height(system_bar_height.statusBarHeight);
        }
      } catch (error) {
        NativeModules.Log.d("ai_player_page", "获取状态栏高度抛出异常：" + error);
        console.log('获取状态栏高度失败:', error);
      }
    };

    get_system_bar_height();
  }, []);

  NativeModules.Log.d("ai_player_page", "进入 StatusBarView 页面渲染。。。。");

  return (
    <View style={[styles.container, { height: status_bar_height }]} />
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});

export default StatusBarView;
