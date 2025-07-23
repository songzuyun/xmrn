import api from "./requestClient";

/**
 * 获取临时访问令牌
 */
export const getSecureAccessToken = () => {
    const url = '/ximalayaos-openapi-xm/oauth2/secure_access_token'
    return api.get(url)
}

/**
 * 刷新令牌
 */
export const getRefresshToken = () => {
    const url = '/ximalayaos-openapi-xm/oauth2/refresh_token'
    return api.get(url)
}

/**
 * 手机号获取访问令牌
 * @param mobile 手机号
 * @returns 
 */
export const getTokenByMobile = (mobile: string) => {
    const url = '/ximalayaos-openapi-xm/bff/oauth2/mobile_user'
    return api.get(url)
}

