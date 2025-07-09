import React from 'react';
import { StyleSheet, View, Image, ViewStyle, ImageStyle, Text, NativeModules } from 'react-native';
import { Touch } from '@xmly/rn-components';
import { xmCarUIEle, xmCarUIShortSpace } from '../../utils/bigScreen';
import icon_arrow_right from '../../appImages/icon_arrow_right';
import buytips_vip from '../../appImages/buytips_vip';
import buytips_child_vip from '../../appImages/buytips_child_vip';
import buytips_svip from '../../appImages/buytips_svip';
import buytips_album from '../../appImages/buytips_album';
import GlobalText from '../GlobalText';
import requestBuyTips from '../../services/requestBuyTips';
import useApp from '../../hooks/useApp';
import PlayStatusContext from '../../context/playStatusContext';
import { getParamsFromMediaId } from '../../utils';
import useIsMounted from '../../hooks/useIsMounted';

interface BuyTipsResult {
  id: number;
  price_type: number;
  price: number;
  discount_price: number;
  is_paid: boolean;
  is_vip_free: boolean;
  is_vip_only: boolean;
  vip_first_status: number;
  buy_vip_desc: string;
  buy_album_desc: string;
  sub_vip_tab_type: number;
  button_text: string;
  jump_pay_h5_params: string;
}

interface HeaderRowProps {
  onPressBack: () => void;
  isLandscape: boolean;
  style?: ViewStyle;
  albumId?: string | null;
  trackId?: string;
  priorLogin?: boolean;
  docfullscreen?: boolean;
}

const getBaseColor = (buyTipsResult: BuyTipsResult | null) => {
  if (!buyTipsResult) return '#FFFFFF';
  
  let baseColor = '#FFFFFF';
  if (buyTipsResult.buy_vip_desc !== undefined) {
    switch (buyTipsResult.sub_vip_tab_type) {
      case 1:
        baseColor = '#F7C7B3';
        break;
      case 2:
        baseColor = '#FFEA8A';
        break;
      case 3:
        baseColor = '#D3E7FF';
        break;
    }
  }
  return baseColor;
};

const getTipsImageWidth = (buyTipsResult: BuyTipsResult | null) => {
  if (!buyTipsResult) return 0;
  if (buyTipsResult.buy_vip_desc !== undefined) {
    switch (buyTipsResult.sub_vip_tab_type) {
      case 1:
        return 80;
      case 2:
        return 150;
      case 3:
        return 95;
      default:
        return 0;
    }
  } else {
    return 128;
  }
  return 0;
};

const getBuyDesc = (buyTipsResult: BuyTipsResult | null) => {
  if (!buyTipsResult) return null;
  console.log('getBuyDesc 参数打印:', {
    buyTipsResult,
    buy_vip_desc: buyTipsResult?.buy_vip_desc,
    buy_album_desc: buyTipsResult?.buy_album_desc,
  });
  if (buyTipsResult?.buy_vip_desc !== undefined) {
    return buyTipsResult?.buy_vip_desc
  } else {
    return buyTipsResult?.buy_album_desc || null;
  }
};

const HeaderRowContent: React.FC<HeaderRowProps> = ({ onPressBack, isLandscape, style, docfullscreen }) => {
  const { userInfo } = useApp();
  const playStatus = React.useContext(PlayStatusContext);
  const isMounted = useIsMounted();

  let albumId = playStatus.mediaInfo?.album_id;
  let trackId = playStatus.mediaInfo?.track_id;
  if ((!albumId || !trackId) && playStatus.mediaId) {
    const params = getParamsFromMediaId(playStatus.mediaId);
    if (!albumId) albumId = params['album_id'];
    if (!trackId) trackId = params['track_id'];
  }
  const [buyTipsResult, setBuyTipsResult] = React.useState<BuyTipsResult | null>(null);
  const getBuyTips = async (albumId: number| null,trackId: number| null,islogin: boolean) => {
    if (albumId) {
      try {
        const result = await requestBuyTips({
          id: albumId,
          track_id: trackId,
          prior_login: islogin,
        })
        let buyTipsObj = result;
        if (typeof result === 'string') {
          console.log('result 参数打印:', result);
          try {
            buyTipsObj = JSON.parse(result);
          } catch (e) {
            console.error('buyTipsResult 解析失败', e);
            buyTipsObj = null;
          }
        }
        if (isMounted.current) { 
          setBuyTipsResult(buyTipsObj as BuyTipsResult);
        }
      } catch (error) {
        console.error('获取购买提示失败', error)
      }    
    }
  }
  React.useEffect(() => {
    getBuyTips(Number(albumId), Number(trackId), userInfo?.detailInfo?.isLogin || false)
  }, [albumId, trackId, userInfo?.detailInfo?.isLogin]);

  const getColors = () => {
    if (!buyTipsResult) return {};
    
    const baseColor = getBaseColor(buyTipsResult);
    return {
      backgroundColor: `#${baseColor.slice(1)}14`, // 透明度0.08 = 14
      borderColor: `#${baseColor.slice(1)}1F`,     // 透明度0.12 = 1F
    };
  };

  const getTipsImage = () => {
    if (!buyTipsResult) return null;
    
    if (buyTipsResult.buy_vip_desc !== undefined) {
      switch (buyTipsResult.sub_vip_tab_type) {
        case 1:
          return buytips_vip;
        case 2:
          return buytips_child_vip;
        case 3:
          return buytips_svip;
        default:
          return null;
      }
    } else {
      return buytips_album;
    }
    return null;
  };

  const handleBuyPress = () => {
    // TODO: 处理购买按钮点击
    console.log('handleBuyPress 参数打印:', {
      buyTipsResult,
      timestamp: new Date().getTime()
    });
    if (buyTipsResult?.jump_pay_h5_params) {
      NativeModules.Page.start(`tingcar://open?msg_type=purchase_dialog&extra=${buyTipsResult?.jump_pay_h5_params}`)
    } else {
      const params = new URLSearchParams({
        'album_id': albumId || ''
      }).toString();
      NativeModules.Page.start(`tingcar://open?msg_type=purchase_dialog&extra=${params}`)
    }
  };
  const tipsImageWidth = getTipsImageWidth(buyTipsResult);
  console.log('tipsImageWidth 参数打印:', tipsImageWidth);
  return (
    <View style={[styles.headerRow, {
      height: xmCarUIShortSpace(72),
    }, style]}>
      <Touch
        onPress={onPressBack}
        hitSlop={{
          top: xmCarUIShortSpace(10),
          bottom: xmCarUIShortSpace(10),
          left: xmCarUIShortSpace(5),
          right: xmCarUIShortSpace(5),
        }}
        accessibilityLabel="返回"
        style={[styles.backButton, {
          height: xmCarUIShortSpace(48),
          marginLeft: isLandscape ? xmCarUIEle(56) : xmCarUIShortSpace(56),
        }]}>
        <Image
          source={icon_arrow_right}
          style={[styles.iconArrow, { 
            width: xmCarUIShortSpace(48),
            height: xmCarUIShortSpace(48),
            tintColor: '#FFFFFF' 
          }]}
        />
      </Touch>
      
      {docfullscreen ? (
        // 全屏阅读模式下显示"退出全屏阅读"文案
        <Touch
        onPress={onPressBack}
        hitSlop={{
          top: xmCarUIShortSpace(10),
          bottom: xmCarUIShortSpace(10),
          left: xmCarUIShortSpace(5),
          right: xmCarUIShortSpace(5),
        }}
        accessibilityLabel="退出全屏阅读"
        >
            <GlobalText style={[styles.fullscreenExitText, {
            marginLeft: isLandscape ? xmCarUIEle(40) : xmCarUIShortSpace(40),
            fontSize: 28,
            fontWeight: '500',
            color: 'rgba(255, 255, 255, 0.8)',
            textAlignVertical: 'center',
            includeFontPadding: false,
          }]}>
            退出全屏阅读
          </GlobalText>
        </Touch>
        
      ) : (
        // 非全屏模式下显示购买提示
        (buyTipsResult?.buy_album_desc || buyTipsResult?.buy_vip_desc) && (
          <View style={[styles.tipsContainer, {
            height: '100%',
            marginLeft: isLandscape? xmCarUIEle(40) : xmCarUIShortSpace(8),
            borderRadius: xmCarUIShortSpace(9),
            borderWidth: 0.8,
            borderStyle: 'solid',
            ...getColors(),
          }]}>
            {getTipsImage() && (
              <Touch
                onPress={handleBuyPress}
                style={styles.tipsContentWrapper}
                activeOpacity={1}
                >
                <Image
                  source={getTipsImage()}
                  style={[styles.tipsImage, {
                    height: isLandscape? xmCarUIShortSpace(40) : xmCarUIEle(40),
                    width:isLandscape? xmCarUIEle(tipsImageWidth) : xmCarUIShortSpace(tipsImageWidth),
                    marginLeft: isLandscape? xmCarUIEle(32) : xmCarUIShortSpace(32),
                  }]}
                  resizeMode="contain"
                />
                <View style={[styles.divider, {
                  width: isLandscape? xmCarUIEle(1) : xmCarUIShortSpace(1),
                  height: xmCarUIShortSpace(24),
                  backgroundColor: `#${getBaseColor(buyTipsResult).slice(1)}4D`,
                  marginLeft: isLandscape? xmCarUIEle(16) : xmCarUIShortSpace(16),
                }]} />
                <View
                  style={[styles.buyButton, {
                    height: xmCarUIShortSpace(46),
                    borderRadius: xmCarUIShortSpace(100),
                    marginLeft: isLandscape? xmCarUIEle(16) : xmCarUIShortSpace(16),
                    marginRight: isLandscape? xmCarUIEle(16) : xmCarUIShortSpace(16),
                    paddingHorizontal: xmCarUIShortSpace(16),
                    backgroundColor: `#${getBaseColor(buyTipsResult).slice(1)}1F`,
                  }]}
                >
                  <GlobalText style={[styles.buyButtonText, {
                    color: getBaseColor(buyTipsResult),
                    fontSize: xmCarUIShortSpace(24),
                    lineHeight: xmCarUIShortSpace(46),
                  }]}>
                    {buyTipsResult?.button_text || '立即购买'}
                  </GlobalText>
                </View>
                {getBuyDesc(buyTipsResult) && (
                  <GlobalText
                    style={[
                      {
                        marginLeft: isLandscape ? xmCarUIEle(16) : xmCarUIShortSpace(16),
                        marginRight: isLandscape ? xmCarUIEle(32) : xmCarUIShortSpace(32),
                        fontSize: xmCarUIShortSpace(26),
                        color: getBaseColor(buyTipsResult),
                        lineHeight: xmCarUIShortSpace(36),
                      },
                    ]}
                  >
                    {getBuyDesc(buyTipsResult)}
                  </GlobalText>
                )}
              </Touch>
            )}
          </View>
        )
      )}
    </View>
  );
};

const HeaderRow: React.FC<HeaderRowProps> = (props) => {
  return (
    <HeaderRowContent {...props} />
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    justifyContent: 'center',
  },
  iconArrow: {},
  tipsContainer: {
    justifyContent: 'center',
    flexShrink: 1,
  },
  tipsImage: {
    // width: 'auto', // 删除这个无效的width设置
  },
  tipsContentWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  divider: {},
  buyButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  buyButtonText: {
    fontWeight: '500',
    textAlignVertical: 'center',
    includeFontPadding: false,
    textAlign: 'center',
  },
  fullscreenExitText: {
    marginLeft: xmCarUIShortSpace(40),
    fontSize: 28,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
});

export default HeaderRow; 