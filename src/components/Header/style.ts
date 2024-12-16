import { View, Text, Image } from 'react-native'
import styled from 'styled-components'
import { Touch } from '@xmly/rn-components'
import { hitSlop } from '@xmly/rn-utils'

export const HeaderContainer = styled(View)`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background-color: transparent;
  height: 44px;
`
export const HeaderLeft = styled(View)`
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
`
export const HeaderTitle = styled(View)`
  flex-direction: row;
  align-items: center;
  justify-content: center;
`
export const HeaderRight = styled(View)`
  flex: 0 1 24px;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
`
export const Title = styled(Text)`
  font-size: 16px;
  font-family: PingFangSC-Medium;
  font-weight: 500;
  color: #000;
  line-height: 22px;
`
export const BaseBtn = styled(Touch).attrs({
  activeOpacity: 1,
  hitSlop: hitSlop(10),
})`
  width: 24px;
  height: 24px;
  margin: 10px 0;
  justify-content: center;
  align-items: center;
`
export const BackBtn = styled(BaseBtn)`
  padding: 2px;
`
export const BtnIcon = styled(Image).attrs({
  resizeMode: 'contain',
})``
