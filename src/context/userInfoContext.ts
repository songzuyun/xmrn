import React from 'react'
import UserLoginStatus from '../types/userLoginStatus'
import { AccountGetUserInfoData } from '../types/accountGetUserInfoData'
import { TokenData } from '../types/tokenType'

export type UserInfoContextType = {
  loginStatus: UserLoginStatus
  detailInfo: AccountGetUserInfoData | null
  tokenInfo: TokenData | null
}

export const UserInfoContext = React.createContext<UserInfoContextType>({
  loginStatus: UserLoginStatus.UNSET,
  detailInfo: null,
  tokenInfo: null
})
