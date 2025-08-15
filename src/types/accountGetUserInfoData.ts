export type AccountGetUserInfoData = {
  uid: number
  imgUrl: string
  nickName: string
  phone: string
  isLogin: boolean
  isVip: boolean
  isChildVip?: boolean
  isMasterClassVip?: boolean
  vipExpireTime: number
  childVipExpireTime?: number
  masterClassVipExpireTime?: number
}
