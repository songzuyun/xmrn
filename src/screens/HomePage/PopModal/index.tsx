import { StyleSheet, View, Modal, Text, Image } from 'react-native'
import React, { useContext, useState, useEffect } from 'react'
import { popItemType } from '../../../types/popItemType'
import { xmCarUIEle, xmCarUIFont, xmCarUIVSpace } from '../../../utils/bigScreen'
import { FastImage, Touch } from '@xmly/rn-components'
import { ThemeContext } from '../../../context/themeContext'
import { Toast } from '@xmly/rn-sdk'
import eventActivityReport from '../../../eventReport/eventActivityReport'
import { safetyToString } from '@xmly/rn-utils'
import { useNavigation } from '@react-navigation/native'
import { RootNavigationProps } from '../../../routes/type'
import GlobalText from '../../../components/GlobalText'
import pop_close from '../../../appImages/pop_close';
import NativePage from '../../../specs/NativePage';
import useRequestStore from "../../../store/useRequestStore";

type Props = {
  item: popItemType | undefined
  visible: boolean
  onClose: () => void
}

const PopModal = ({ item, visible, onClose }: Props) => {
  const theme = useContext(ThemeContext)
  const navigation = useNavigation<RootNavigationProps>()
  const [show, setShow] = useState<boolean>()

  const { commonParam } = useRequestStore()
  const { app_key = '' } = commonParam || {}

  useEffect(() => {
    setShow(visible)
  }, [visible])

  const handleRequestClose = () => {
    onClose()
    eventActivityReport.pageViewActivityClick({ appkey: app_key, activityName: item?.show_content_title || '', url: item?.event_value || '', jumpType: safetyToString(item?.event_type), buttonName: '取消' })
  }
  // 跳转类型(1=专辑,2=声音,3=url,4=听单,5=页面)
  const handleClickItem = (item: popItemType | undefined) => {
    const { event_type, event_value, show_content_title } = item || {}

    eventActivityReport.pageViewActivityClick({ appkey: app_key, activityName: item?.show_content_title || '', url: item?.event_value || '', jumpType: safetyToString(item?.event_type), buttonName: '点击' })

    switch (event_type) {
      case 1:
        navigation.navigate('AlbumDetailPage', {
          title: '',
          albumId: item?.id || 0
        })
        break;
      case 2:
        // 2.0再处理
        break;
      case 3:
        navigation.navigate('WebViewPage', {
          title: show_content_title,
          sourceURL: event_value,
        })
        break;
      case 4:
        navigation.navigate('SceneListPage', {
          sceneName: show_content_title,
          sceneId: safetyToString(event_value)
        })
        break;
      case 5:
        if (event_value === 'vip') {
          // songzuyun todo获取支付h5
          navigation.navigate('VipPage', {
            title: '会员中心'
          })
        }
        break;
      default:
        break;
    }
    handleRequestClose()
  }

  return (
    <Modal
      visible={show}
      transparent
      animationType="fade"
      onRequestClose={handleRequestClose}
      style={{ backgroundColor: "green" }}
    >
      <View style={styles.container}>
        <Touch onPress={() => handleClickItem(item)}>
          <FastImage
            style={styles.popImg}
            source={{ uri: item?.show_content_value }}
            resizeMode="cover"
            onError={() => console.log('图片加载失败: ')}
          />
        </Touch>

        <Touch onPress={handleRequestClose}>
          <Image
            style={styles.closeImg}
            source={pop_close}
            resizeMode="cover"
          />
        </Touch>
      </View>
    </Modal>
  )
}

export default PopModal

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popImg: {
    height: xmCarUIEle(568 * 1.5),
    width: xmCarUIEle(571 * 1.5),
  },
  closeImg: {
    height: xmCarUIEle(42 * 1.5),
    width: xmCarUIEle(42 * 1.5),
    marginTop: xmCarUIVSpace(13 * 1.5)
  },
})
