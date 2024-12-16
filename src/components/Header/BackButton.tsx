import React from 'react'
import { finishRN } from '@xmly/rn-utils'
import { BackBtn, BtnIcon } from './style'
import icon_back from '../../appImages/icon_back'

interface BackButtonProps {}

const BackButton: React.FC<BackButtonProps> = () => {
  function back() {
    finishRN()
  }
  return (
    <BackBtn onPress={back}>
      <BtnIcon source={icon_back} style={{ tintColor: '#222' }} />
    </BackBtn>
  )
}

export default BackButton
