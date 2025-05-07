import React, { useEffect } from 'react'
import { Modal, View, Text, StyleSheet, ActivityIndicator, NativeModules } from 'react-native'
import aiRadioCreate from '../../services/requestAIRadioCreate'
import { useWebSocket } from '../../context/webSocketService'
import { useAIChannelInfoQuery } from '../../models/AIChannelInfoQuery'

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

const AIChannelCreateGlobalModal: React.FC<GlobalModalProps> = ({ visible, onClose }) => {
  const { loadAIChannelFrameWorkInfo } = useAIChannelInfoQuery()

  // const { createAiChannelEvent, getPlayInfoEvent } = useWebSocket();
  // createAiChannelEvent("创建AI电台");

  useEffect(() => {
    if (visible) {
      const fetchData = async () => {
        try {
          const response = await aiRadioCreate('我想听军事相关的')
          const data: AIRadioResponse = JSON.parse(response)
          console.log('AI Radio Create Response:', {
            type: data.type,
            title: data.title,
            tag: data.tag,
            cover: data.cover,
            radioId: data.radio_id,
            isSubscribed: data.subscribe,
            status: data.status
          })
          NativeModules.Log.d("airadio_create", 'AI Radio Create Response:' + data.title + ", " + data.radio_id + ", " + data.status)
            // type: data.type,
            // title: data.title,
            // tag: data.tag,
            // cover: data.cover,
            // radioId: data.radio_id,
            // isSubscribed: data.subscribe,
            // status: data.status)
          if (data.status === 0) {
            NativeModules.Log.d("airadio_create", "开始加载AI电台框架信息")
            loadAIChannelFrameWorkInfo(data.radio_id.toString(), 'subscribe', 'create_ai_channel')
          }
        } catch (error) {
          console.error('Failed to create AI Radio:', error)
        }
      }
      fetchData()
    }
  }, [visible, loadAIChannelFrameWorkInfo])

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.modal}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.text}>正在创建 AI 电台...</Text>
        </View>
      </View>
    </Modal>
  )
}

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