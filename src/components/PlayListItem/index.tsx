import React, { useContext } from 'react';
import { StyleSheet, View, Image, TouchableOpacity, NativeModules } from 'react-native';
import { xmCarUIEle, xmCarUIShortFont, xmCarUIShortSpace } from '../../utils/bigScreen';
import GlobalText from '../GlobalText';
import { ThemeContext } from '../../context/themeContext';
import PlayStatusContext from '../../context/playStatusContext';
import player_list_current_icon from '../../appImages/player_list_current_icon';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import { PlayItem } from '../../context/PlayListContext';

interface PlayListItemProps {
  item: PlayItem;
  currentMediaId: string;
  currentTrackId: string | null;
}

// 辅助函数，用于从 mediaId 字符串提取 track_id
const getTrackId = (mediaId: string | undefined): string | null => {
  if (!mediaId) return null;
  const match = mediaId.match(/track_id=(\d+)/);
  return match ? match[1] : null;
};

// 使用 React.memo 包裹组件以优化性能
const PlayListItem: React.FC<PlayListItemProps> = React.memo(({ item, currentMediaId, currentTrackId }) => {
  const theme = useContext(ThemeContext);
  
  const itemTrackId = getTrackId(item.mediaId);
  const isCurrentPlaying = item.radio_id ? item.mediaId === currentMediaId : itemTrackId === currentTrackId;
  
  console.log('【播放列表】Item MediaId对比:', {
    itemMediaId: item.mediaId,
    itemTrackId,
    currentMediaId,
    currentTrackId,
    isCurrentPlaying,
    itemTitle: item.title,
    itemRadioId: item.radio_id,
    itemStartAt: item.start_at,
    itemEndAt: item.end_at
  });
/**
 * 判断当前时间是否在指定时间范围内
 * @param {string} time - 格式为"开始时间-结束时间"的时间范围字符串，如"HH:mm-HH:mm"
 * @returns {number} - 返回时间状态：-2(格式错误)，-1(已过期)，0(当前时间段)，1(未来时间段)
 * @throws {Error} - 如果时间格式不正确会抛出错误
 */
const isInTime = (time:string) => {
  // 检查时间字符串是否为空或不包含必要的分隔符
  if (!time || !time.includes('-') || !time.includes(':')) {
    return -2;
  }

  // 分割开始时间和结束时间
  const args = time.split('-').filter(item => item);
  
  // 根据时间格式判断类型
  const timeParts = args[0].split(':').filter(item => item);
  const onlyHasHour = timeParts.length === 2;
  const hasDay = timeParts.length === 3;
  const hasYear = timeParts.length === 5;
  
  // 根据不同时间格式确定日期格式
  let dateFormat = '';
  if (hasDay) {
    dateFormat = 'dd:HH:mm';
  } else if (hasYear) {
    dateFormat = 'yy:MM:dd:HH:mm';
  } else if (onlyHasHour) {
    dateFormat = 'HH:mm';
  } else {
    return -2;
  }
  
  try {
    const now = new Date();
    let formattedNow = '';
    
    // 根据不同格式格式化当前时间
    if (onlyHasHour) {
      formattedNow = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    } else if (hasDay) {
      formattedNow = `${String(now.getDate()).padStart(2, '0')}:${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    } else if (hasYear) {
      formattedNow = `${String(now.getFullYear() % 100).padStart(2, '0')}:${String(now.getMonth() + 1).padStart(2, '0')}:${String(now.getDate()).padStart(2, '0')}:${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }
    
    // 解析时间字符串为日期对象
    const parseTime = (timeStr: string, format: string) => {
      const parts = timeStr.split(':');
      const date = new Date();
      
      if (format === 'HH:mm') {
        date.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0, 0);
      } else if (format === 'dd:HH:mm') {
        date.setDate(parseInt(parts[0], 10));
        date.setHours(parseInt(parts[1], 10), parseInt(parts[2], 10), 0, 0);
      } else if (format === 'yy:MM:dd:HH:mm') {
        date.setFullYear(2000 + parseInt(parts[0], 10));
        date.setMonth(parseInt(parts[1], 10) - 1);
        date.setDate(parseInt(parts[2], 10));
        date.setHours(parseInt(parts[3], 10), parseInt(parts[4], 10), 0, 0);
      }
      
      return date.getTime();
    };
    
    // 解析当前时间、开始时间
    const nowTime = parseTime(formattedNow, dateFormat);
    const startTime = parseTime(args[0], dateFormat);
    
    // 处理结束时间特殊情况 (00:00 转换为 23:59)
    let endTimeStr = args[1];
    if (endTimeStr.includes('00:00')) {
      if (hasDay) {
        const parts = endTimeStr.split(':').filter(item => item);
        endTimeStr = `${parts[0]}:23:59`;
      } else if (hasYear) {
        const parts = endTimeStr.split(':').filter(item => item);
        endTimeStr = `${parts[0]}:${parts[1]}:${parts[2]}:23:59`;
      } else if (onlyHasHour) {
        endTimeStr = '23:59';
      }
    }
    
    // 解析结束时间
    const endTime = parseTime(endTimeStr, dateFormat);
    
    // 判断当前时间与时间范围的关系
    if (nowTime >= endTime) {
      return -1; // 已过期
    } else if (nowTime >= startTime && nowTime < endTime) {
      return 0;  // 当前时间段
    } else {
      return 1;  // 未来时间段
    }
  } catch (e) {
    console.error('时间解析错误:', e);
    return -2; // 解析错误
  }
  
  return -2;
};
const textColor = isCurrentPlaying ? '#FFFFFF' : item.radio_id ? isInTime(item.start_at + '-' + item.end_at) === 1 ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.4)';
  
  const handlePress = () => {
    // 如果点击的是当前正在播放的项，则不处理
    if (isCurrentPlaying || isInTime(item.start_at + '-' + item.end_at) === 1) {
      return;
    }
    NativeRNAudioPlayer.playWithMediaId(item.mediaId);
  };
  
  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={1}>
      <View style={[styles.container, { height: xmCarUIShortSpace(120), paddingLeft: item.radio_id ? xmCarUIEle(56) : 0 }]}>
        {!item.radio_id && <View style={[styles.orderNumber, { 
          width: xmCarUIEle(96), 
          height: xmCarUIEle(64), 
          marginLeft: xmCarUIEle(16) 
        }]}>
          {isCurrentPlaying ? (
            <Image source={player_list_current_icon} style={{ 
              width: xmCarUIShortFont(32), 
              height: xmCarUIShortFont(32) 
            }} />
          ) : (
            <GlobalText 
              style={[styles.orderNumberText, { 
                color: textColor,
                fontSize: xmCarUIShortFont(28),
                lineHeight: xmCarUIShortFont(30),
              }]}
              numberOfLines={1}
            >
              {(parseInt(item.orderNum) + 1).toString()}
            </GlobalText>
          )}
        </View>}
        <View style={[styles.contentContainer, { 
          // marginLeft: xmCarUIEle(16), 
          marginRight: xmCarUIEle(32) 
        }]}>
          <GlobalText 
            style={[styles.title, { 
              color: textColor,
              fontSize: xmCarUIShortFont(28),
              marginBottom: xmCarUIShortSpace(8)
            }]} 
            numberOfLines={1}
          >
            {item.title}
          </GlobalText>
          {!item.radio_id && <GlobalText 
            style={[styles.duration, { 
              color: textColor,
              fontSize: xmCarUIShortFont(24)
            }]}
          >
            {item.duration}
          </GlobalText>}
          {item.radio_id && <GlobalText 
            style={[styles.duration, { 
              color: textColor,
              fontSize: xmCarUIShortFont(24)
            }]}
          >
            {item.start_at} - {item.end_at}
          </GlobalText>}
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  orderNumber: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  orderNumberText: {
    fontWeight: '500',
    fontFamily: 'xmly_number',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontWeight: '500',
  },
  duration: {
    fontFamily: 'xmly_number',
  },
});

export default PlayListItem; 