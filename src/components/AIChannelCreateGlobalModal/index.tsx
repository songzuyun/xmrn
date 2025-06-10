import React, { useEffect, memo, useCallback } from 'react'
import { Modal, View, Text, StyleSheet, ActivityIndicator, NativeModules } from 'react-native'
import aiRadioCreate from '../../services/requestAIRadioCreate'
import { AI_CHANNEL_STATUS, FRAMEWORK_STATUS, useWebSocket, useCreateRadioID, useAiChannelInfoStatus } from '../../context/webSocketService'
import { useNavigation } from '@react-navigation/native'
import { RootNavigationProps } from '../../routes/type'
import NativeLog from '../../specs/NativeLog'

interface GlobalModalProps {
  visible: boolean
  onClose: () => void
}

interface AIRadioResponse {
  type: string
  title: string | null
  tag: string
  cover: string | null
  radio_id: number
  subscribe: boolean
  status: number
}

const AIChannelCreateGlobalModal: React.FC<GlobalModalProps> = memo(({ visible, onClose }) => {

  // const { createAiChannelEvent, getPlayInfoEvent } = useWebSocket();
  // createAiChannelEvent("创建AI电台");

  const navigation = useNavigation<RootNavigationProps>()

  const { loadAIChannelFrameWorkInfo, loadEpisodeListInfo } = useWebSocket();
  const createRadioID = useCreateRadioID();
  const aiChannelInfoStatus = useAiChannelInfoStatus();


  useEffect(() => {
    if (visible) {
      NativeLog.d("airadio_create", "Modal: aiChannelState changed: " + aiChannelInfoStatus);
      NativeLog.d("airadio_create", "Modal: FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE = " + FRAMEWORK_STATUS.AICHANNEL_UPDAT_COMPLETE);
      if (aiChannelInfoStatus === AI_CHANNEL_STATUS.LOADED) {
        NativeLog.d("airadio_create", "Modal: 创建电台弹窗应该关闭了。。。。,createRadioID:" + createRadioID)
        // navigation.navigate('AIChannelPlayerPage', {"type": "subscribe"});
        // navigation.navigate('AIChannelPlayerPage', {"type": item.type as 'subscribe' | 'official', "source": "list", "radioId": item.radio_id});
        navigation.navigate('AIChannelPlayerPage', {
          "source": "create_radio",
          "sourceRadioId": createRadioID,
          "radioType": "subscribe"
        });
        onClose()
      }
    }
  }, [aiChannelInfoStatus])

  const handleRequestClose = useCallback(() => {
    NativeLog.d("airadio_create", "Modal: handleRequestClose called")
    onClose();
  }, [onClose]);

  useEffect(() => {
    NativeLog.d("airadio_create", "Modal: 弹窗被调用。。。。。 visible = " + visible)

    

    if (visible) {
      const fetchData = async () => {
        try {

          NativeLog.d("airadio_create", "Modal: 开始创建AI电台")
          const response = await aiRadioCreate('我想听旅游相关资讯')
          const data: AIRadioResponse = JSON.parse(response)
          NativeLog.d("airadio_create", 'Modal: AI Radio Create Response:' + data.title + ", " + data.radio_id + ", " + data.status)
          if (data.status === 0) {
            NativeLog.d("airadio_create", "Modal: 开始加载AI电台框架信息")
            loadEpisodeListInfo(data.radio_id.toString())
          }
        } catch (error) {
          console.error('Failed to create AI Radio:', error)
        }
      }
      fetchData()
    }
  }, [visible, loadEpisodeListInfo])

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleRequestClose}
    >
      <View style={styles.container}>
        <View style={styles.modal}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.text}>正在创建 AI 电台...</Text>
        </View>
      </View>
    </Modal>
  )
})

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modal: {
    width: 300,
    height: 200,
    backgroundColor: 'white',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  text: {
    fontSize: 16,
    color: '#333',
    marginTop: 16,
  },
})

export default AIChannelCreateGlobalModal