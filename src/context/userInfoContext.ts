import React from 'react'
import UserLoginStatus from '../types/userLoginStatus'
import { AccountGetUserInfoData } from '../types/accountGetUserInfoData'

export type UserInfoContextType = {
  loginStatus: UserLoginStatus
  detailInfo: AccountGetUserInfoData | null
}

export const UserInfoContext = React.createContext<UserInfoContextType>({
  loginStatus: UserLoginStatus.UNSET,
  detailInfo: null,
})
