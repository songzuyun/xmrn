import React from 'react'

import { useSafeAreaInsets } from 'react-native-safe-area-context'
import BackButton from './BackButton'
import {
  HeaderContainer,
  HeaderLeft,
  HeaderTitle,
  Title,
  HeaderRight,
} from './style'

interface HeaderProps {
  title: string | null
  rightButton?: React.ReactNode
}

const Header: React.FC<HeaderProps> = ({ title, rightButton }) => {
  const insets = useSafeAreaInsets()

  return (
    <HeaderContainer style={[{ marginTop: insets.top }]}>
      <HeaderLeft>
        <BackButton />
      </HeaderLeft>
      {title ? (
        <HeaderTitle>
          <Title>{title}</Title>
        </HeaderTitle>
      ) : null}
      <HeaderRight style={{ right: insets.right }}>
        {rightButton ? rightButton : null}
      </HeaderRight>
    </HeaderContainer>
  )
}

export default Header
