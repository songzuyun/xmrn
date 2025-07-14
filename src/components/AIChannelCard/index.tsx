import React, { useContext, useEffect, useState } from 'react';
import { View, StyleSheet, Image, TouchableOpacity, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { xmCarUIEle, xmCarUIFont, xmCarUIHSpace, xmCarUIShortSpace, xmCarUIVSpace } from '../../utils/bigScreen';
import banner_icon_play from '../../appImages/banner_icon_play';
import GlobalText from '../GlobalText';
import { ThemeContext } from '../../context/themeContext';
import { Touch } from '@xmly/rn-components';
import { getItemBackgroundColor } from '../../utils';
import UnsubscribeConfirmManager from '../../screens/Dialog/AIChannelUnsubscribeDialog/UnsubscribeConfirmManager';
import banner_cover_mask from '../../appImages/banner_cover_mask';
import { useNavigation } from '@react-navigation/native';
import { RootNavigationProps } from '../../routes/type';
import { PLAYER_SOURCE, useCurrentRadioType, useWebSocket } from '../../context/webSocketService';
import useRNImage from '../../hooks/useRNImage';
import { PlaybackState } from '../../context/playStatusContext';
import PlayStatusContext from '../../context/playStatusContext';
import banner_icon_pause from '../../appImages/banner_icon_pause';
import NativeRNAudioPlayer from '../../specs/NativeRNAudioPlayer';
import NativeLog from '../../specs/NativeLog';
import aiChannelEventReport from '../../aiChannelEventReport';

interface AIChannelCardProps {
  radioId: string;
  creatorUid: string;
  /** 主标题 */
  title: string;
  /** 副标题或描述 */
  description: string;
  /** 封面图片地址 */
  imageUrl: string;
  radioType: string;
  type: string;
  /** 卡片宽度 */
  width?: number;
  /** 自定义样式 */
  style?: ViewStyle;
}

/**
 * AIChannelCard - AI频道卡片组件
 * @param props 组件属性
 */
const AIChannelCard: React.FC<AIChannelCardProps> = ({
  radioId,
  creatorUid,
  title,
  description,
  imageUrl,
  radioType,
  width,
  style,
  type,
}) => {
  const { loadEpisodeListInfo } = useWebSocket();
  const navigation = useNavigation<RootNavigationProps>();
  const [gradientColors, setGradientColors] = useState({
    topLeft: 'rgba(0, 0, 0, 0.5)',
    bottomRight: 'rgba(0, 0, 0, 0.5)'
  });
  const themeImages = useRNImage()

  const playStatus = useContext(PlayStatusContext)
  const [playerId, setPlayerId] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const {updateCurrentRadioType} = useWebSocket();

  useEffect(() => {
    if (radioId) {
      setPlayerId(radioId)
    }
  }, [radioId])
  
  // 监听播放状态和媒体信息变化，更新isPlaying状态
  useEffect(() => {
    NativeLog.d("airadio_card", "playStatus.mediaInfo = " + JSON.stringify(playStatus.mediaInfo))
    NativeLog.d("airadio_card", `playStatus.mediaInfo?.radio_id = ${playStatus.mediaInfo?.radio_id}`)
    NativeLog.d("airadio_card", `playerId = ${playerId}`)
    if (playStatus.mediaInfo?.radio_id != playerId) {
      NativeLog.d("airadio_card", "设置为非播放状态11, isPlaying = " + isPlaying)
      // 当card_id不匹配时，设置为非播放状态
      if (isPlaying) {
        setIsPlaying(false)
      }
    } else {
      NativeLog.d("airadio_card", "设置为非播放状态00000, isPlaying = " + isPlaying)
      // 当card_id匹配时，根据播放状态设置isPlaying
      if (playStatus.state === PlaybackState.STATE_PLAYING && !isPlaying) {
        NativeLog.d("airadio_card", "设置为播放状态")
        setIsPlaying(true)
      } else if (playStatus.state === PlaybackState.STATE_PAUSED && isPlaying) {
        NativeLog.d("airadio_card", "设置为播放状态22")
        setIsPlaying(false)
      }
    }
  }, [playStatus.state, playStatus.mediaInfo?.radio_id, playerId, isPlaying])

  useEffect(() => {
    if (imageUrl) {
      getItemBackgroundColor(imageUrl).then((res) => {
        setGradientColors({
          topLeft: res.topLeft,
          bottomRight: res.bottomRight
        })
      })
    }
  }, [imageUrl]);

  const handleMorePress = (radioId: string, creatorUid: string) => {
    NativeLog.d("airadio_card", `handleMorePress radioId = ${radioId}`)
    aiChannelEventReport.channelCardMore({ cardId: radioId, cardName: title, currPage: "AIChannelListPage", xmRequestId: "" })
    UnsubscribeConfirmManager.show(radioId, creatorUid)
  };

  const handleCardPress = () => {
    updateCurrentRadioType(radioType);
    cardClickReport();
    navigation.navigate('AIChannelPlayerPage', {
      source: PLAYER_SOURCE.AI_CHANNEL_LIST,
      sourceRadioId: radioId,
      radioType: radioType
    });
  };

  const handlePlayPress = () => {
    // TODO: Implement play functionality
    if (isPlaying && playStatus.mediaInfo?.radio_id == radioId) {
      NativeLog.d("airadio_card", `pause radioId = ${radioId}`)
      NativeRNAudioPlayer.pause();
    } else {
      if (playStatus.state === PlaybackState.STATE_PAUSED) {
        NativeLog.d("airadio_card", `pause radioId = ${radioId}`)
        NativeRNAudioPlayer.play();
      } else {
        NativeLog.d("airadio_card", `loadEpisodeListInfo radioId = ${radioId}`)
        updateCurrentRadioType(radioType);
        loadEpisodeListInfo(radioId);
      }
    }
  };

  const cardClickReport = () => {
    if (type === 'official') {
      aiChannelEventReport.offcialChannelCard({
        area: "",
        cardId: radioId,
        cardName: title,
        isplay: isPlaying.toString(),
        currPage: "AIChannelListPage",
        xmRequestId: ""
      })
    }else {
      aiChannelEventReport.myChannelCard({
        area: "",
        cardId: radioId,
        cardName: title,
        isplay: isPlaying.toString(),
        currPage: "AIChannelListPage",
        xmRequestId: ""
      })
    }
  }

  const theme = useContext(ThemeContext);

  return (
    <Touch activeOpacity={1} onPress={handleCardPress}>
      <View
        style={[
          styles.container, 
          width ? { width } : null,
          style
        ]}>
        <LinearGradient
          colors={[gradientColors.topLeft, gradientColors.bottomRight]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.gradientBackground}
        >
          <View style={styles.cardContent}>
            <View style={styles.titleContainer}>
              <GlobalText 
                style={[styles.cardTitle]} 
                numberOfLines={1} ellipsizeMode='tail'>
                {title}
              </GlobalText>
              
              <GlobalText 
                style={[styles.cardSubTitle]} 
                numberOfLines={1} ellipsizeMode='tail'>
                {/* {isPlaying ? playStatus.mediaInfo?.ai_title : description} */}
                {description}
              </GlobalText>
            </View>

            {type !== 'official' && (
              <View style={styles.cardMore}>
                <TouchableOpacity 
                  onPress={() => handleMorePress(radioId, creatorUid)}
                  activeOpacity={0.8}
                >
                  <Image
                    style={{ width: '100%', height: '100%' }}
                    source={themeImages.ic_aichannel_card_more}
                  />
                </TouchableOpacity>
              </View>
            )}
            
            <TouchableOpacity 
              style={styles.playButtonContainer}
              onPress={handlePlayPress}
              activeOpacity={0.8}
            >
              <Image
                style={styles.playPauseIcon}
                source={isPlaying ? banner_icon_pause : banner_icon_play}
              />
            </TouchableOpacity>
            
            <Image
              style={[styles.coverMask, { width: xmCarUIEle(200), height: xmCarUIEle(91), bottom: xmCarUIEle(-10), right:xmCarUIEle(-18) }]}
              source={banner_cover_mask}
              resizeMode="cover"
            />
            
            <View style={styles.coverContainer}>
              <Image
                style={styles.coverImage}
                source={{ uri: imageUrl }}
                resizeMode="cover"
              />
            </View>
          </View>
        </LinearGradient>
      </View>
    </Touch>
  );
};

const styles = StyleSheet.create({
  container: {
    // width: xmCarUIEle(587),
    height: xmCarUIEle(220),
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
    position: 'relative',
  },
  // 卡片内容布局
  cardContent: {
    flex: 1,
    position: 'relative',
    width: '100%',
    height: '100%',
    padding: xmCarUIEle(24),
  },
  // 标题容器
  titleContainer: {
  },
  // 卡片标题
  cardTitle: {
    fontSize: xmCarUIFont(32),
    lineHeight: xmCarUIFont(46),
    paddingRight: xmCarUIHSpace(85), // 考虑到图片宽度(122)+右侧间距(20)+所需额外间距(20)
    overflow: 'hidden',
    fontWeight: '600',
    color: '#FFFFFF', // 将在使用时动态设置为theme.module_title_color
    marginBottom: xmCarUIVSpace(8),
  },
  // 卡片副标题
  cardSubTitle: {
    fontSize: xmCarUIFont(24),
    lineHeight: xmCarUIFont(34),
    color: '#FFFFFF', // 将在使用时动态设置theme的相关颜色
    paddingRight: xmCarUIHSpace(140), // 考虑到图片宽度(122)+右侧间距(20)+所需额外间距(20)
    overflow: 'hidden'
  },
  cardMore: {
    position: 'absolute',
    alignSelf: 'flex-end',
    width: xmCarUIEle(64),
    height: xmCarUIShortSpace(32),
    marginRight: xmCarUIHSpace(16),
    marginTop: xmCarUIShortSpace(16),
  },
  // 播放按钮容器
  playButtonContainer: {
    position: 'absolute',
    left: xmCarUIHSpace(24),
    bottom: xmCarUIVSpace(32),
    zIndex: 10,
    width: xmCarUIEle(100),
    height: xmCarUIEle(100),
    marginLeft: xmCarUIEle(-30),  // 向左偏移以保持图标在原位置
    marginBottom: xmCarUIEle(-30), // 向下偏移以保持图标在原位置
  },
  // 播放/暂停图标
  playPauseIcon: {
    width: xmCarUIEle(40),
    height: xmCarUIEle(40),
    position: 'absolute',
    right: xmCarUIEle(30),  // 将图标定位到容器的右侧
    top: xmCarUIEle(30),    // 将图标定位到容器的顶部
  },
  // 封面容器
  coverContainer: {
    position: 'absolute',
    right: xmCarUIEle(20),
    bottom: xmCarUIVSpace(14),
    width: xmCarUIEle(122),
    height: xmCarUIEle(122),
    borderRadius: xmCarUIEle(6),
    overflow: 'hidden',
    zIndex: 2, // 添加zIndex确保封面图片显示在最上层
  },
  // 封面图片
  coverImage: {
    width: '100%',
    height: '100%',
  },
  // 封面遮罩
  coverMask: {
    position: 'absolute',
    right: xmCarUIEle(0),
    bottom: xmCarUIVSpace(0),
    width: xmCarUIEle(200),
    height: xmCarUIEle(56),
    zIndex: 1, // 添加zIndex确保遮罩显示在封面图片后面
  },
  gradientBackground: {
    width: '100%',
    height: '100%',
  },
});

export default AIChannelCard; 