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
export const getRefresshToken = ({ refresh_token }: { refresh_token: string }) => {
    const url = `/ximalayaos-openapi-xm/oauth2/refresh_token?refresh_token=${refresh_token}`
    return api.get(url)
}

/**
 * 手机号获取访问令牌
 * @param mobile 手机号
 * @returns 
 */
export const getTokenByMobile = ({ mobile }: { mobile: string }) => {
    const url = `/ximalayaos-openapi-xm/bff/oauth2/mobile_user?mobile=${mobile}`
    return api.get(url)
}

/**
 * 号百登录手机号加密
 * @param mobile 加密手机号
 * @returns 
 */
export const getTokenByMobileHB = ({ mobile }: { mobile: string }) => {
    // const url = `/ximalayaos-openapi-xm/haobai/login?mobile=${encodeURIComponent(mobile)}`
    const url = `/ximalayaos-openapi-xm/haobai/login?mobile=${mobile}`
    return api.get(url)
}


/**
 * 获取用户基本信息
 * @param access_token 访问令牌
 * @returns 
 */
export const getUserInfo = () => {
    const url = `/ximalayaos-openapi-xm/profile/user_info`
    return api.get(url)
}

/**
 * 应用配置信息
 * @returns 
 */
export const getAppInfo = () => {
    const url = '/xmly-iot-api/device/app/info'
    return api.get(url)
}

/**
 * 获取模板数据
 * @param tag 标签
 * @returns 
 */
export const getTemplateContent = ({ tag }: { tag?: string }) => {
    const url = `/xmly-iot-api/content/template/get?tag=${tag}`
    return api.get(url)
}

/**
 * 获取分类列表
 * @returns 
 */
export const getCategory = () => {
    const url = `/ximalayaos-openapi-xm/bff/car/get_category`
    return api.get(url)
}

/**
 * 获取二级分类列表
 * @param category_id 一级分类id 
 * @returns 
 */
export const getCategoryTags = ({ category_id }: { category_id: string }) => {
    const url = `/ximalayaos-openapi-xm/bff/car/get_category_tags?category_id=${category_id}`
    return api.get(url)
}

/**
 * 获取分类下专辑列表
 * @param category_id 一级分类id 
 * @param sort 排序
 * @param metadata_attributes 二级分类属性
 * @param page_no 当前页
 * @returns 
 */
export const getCategoryAlbums = ({ category_id, sort, metadata_attributes, page_no }: { category_id: string, sort: string, metadata_attributes?: string, page_no: number }) => {
    const url = `/ximalayaos-openapi-xm/bff/car/get_category_albums?category_id=${category_id}&sort=${sort}&metadata_attributes=${metadata_attributes}&page_no=${page_no}`
    return api.get(url)
}

/**
 * 根据专辑id获取声音列表
 * @param album_id 专辑id
 * @param page 当前页数
 * @param limit 每页大小
 * @param record_id 声音id(定位当前声音列表)；当传入该值时，page无效
 * @param source_type 资源类型(1=xm,2=xxm)
 * @param sort asc-正序（默认），desc-倒序
 * @returns 
 */
export const getTracksByAlbumId = ({ album_id, page, limit, record_id, sort }: { album_id: string, page: number, limit: number, record_id?: number, sort?: string }) => {
    const url = `/xmly-iot-api/content/album/query?album_id=${album_id}&page=${page}&limit=${limit}&record_id=${record_id}&source_type=1&sort=${sort}`
    return api.get(url)
}

/**
 * 根据声音id获取声音列表
 * @param track_id 专辑id
 * @param page 当前页数 当page=0时，获取定位声音列表
 * @param limit 每页大小
 * @param sort asc-正序（默认），desc-倒序
 * @returns 
 */
export const getTracksByTrackId = ({ track_id, page, limit, sort }: { track_id: string, page: number, limit: number, sort?: string }) => {
    const url = `/xmly-iot-api/content/track/query?track_id=${track_id}&page=${page}&limit=${limit}&sort=${sort}`
    return api.get(url)
}

/**
 * 订阅列表
 * @param page 当前页
 * @param limit 每页大小
 * @returns 
 */
export const getSubscribeList = ({ page, limit }: { page: number, limit: number }) => {
    const url = `/ximalayaos-openapi-xm/xfm/subscribe/list?page=${page}&limit=${limit}`
    return api.get(url)
}

/**
 * 订阅
 * @param album_id 专辑id
 * @returns 
 */
export const getSubscribe = ({ album_id }: { album_id: number }) => {
    const url = `/ximalayaos-openapi-xm/xfm/subscribe/subscribe?album_id=${album_id}`
    return api.get(url)
}

/**
 * 取消订阅
 * @param album_id 专辑id
 * @returns 
 */
export const getUnsubscribe = ({ album_id }: { album_id: number }) => {
    const url = `/ximalayaos-openapi-xm/xfm/subscribe/unsubscribe?album_id=${album_id}`
    return api.get(url)
}

/**
 * 播放历史列表
 * @param page 当前页
 * @param limit 每页大小
 * @returns 
 */
export const getHistoryRecord = ({ page, limit }: { page: number, limit: number }) => {
    const url = `/ximalayaos-openapi-xm/xfm/history/query_record?page=${page}&limit=${limit}`
    return api.get(url)
}

/**
 * 批量新增播放历史
 * @param records 记录（json字符串）
 * @returns 
 */
export const getAddHistoryRecord = ({ records }: { records: string }) => {
    const url = `/ximalayaos-openapi-xm/xfm/history/add_records?records=${records}`
    return api.get(url)
}


/**
 * 已购列表
 * @param page 当前页
 * @param limit 每页大小
 * @returns 
 */
export const getBoughtAlbums = ({ page, limit }: { page: number, limit: number }) => {
    const url = `/ximalayaos-openapi-xm/xfm/business/bought_albums?page=${page}&limit=${limit}`
    return api.get(url)
}

/**
 * 搜索专辑
 * @param q 搜索词
 * @param sort 排序条件：relation=综合排序，play=播放量排序，recent=最近排序
 * @param page 当前页
 * @param limit 每页大小
 * @returns 
 */
export const getSearchAlbums = ({ q, sort, page, limit }: { q: string, sort?: string, page: number, limit: number }) => {
    const url = `/ximalayaos-openapi-xm/bff/search/album?page=${page}&limit=${limit}&q=${q}&sort=${sort}`
    return api.get(url)
}

/**
 * 搜索声音
 * @param q 搜索词
 * @param sort 排序条件：relation=综合排序，play=播放量排序，recent=最近排序
 * @param page 当前页
 * @param limit 每页大小
 * @returns 
 */
export const getSearchTracks = ({ q, sort, page, limit }: { q: string, sort?: string, page: number, limit: number }) => {
    const url = `/ximalayaos-openapi-xm/bff/search/track?page=${page}&limit=${limit}&q=${q}&sort=${sort}`
    return api.get(url)
}

/**
 * 搜索精选
 * @param q 搜索词
 * @param sort 排序条件：relation=综合排序，play=播放量排序，recent=最近排序
 * @param page 当前页
 * @param limit 每页大小
 * @returns 
 */
export const getSearchChosen = ({ q, sort, page, limit }: { q: string, sort?: string, page: number, limit: number }) => {
    const url = `/ximalayaos-openapi-xm/bff/search/chosen?page=${page}&limit=${limit}&q=${q}&sort=${sort}`
    return api.get(url)
}

/**
 * 搜索热搜词
 * @param top 热词数量，默认20
 * @returns 
 */
export const getSearchHotWords = ({ top }: { top: number }) => {
    const url = `/ximalayaos-openapi-xm/bff/search/hot_words?top=${top}`
    return api.get(url)
}

/**
 * 搜索联想词
 * @param q 搜索词
 * @returns 
 */
export const getSearchSuggestWords = ({ q }: { q: string }) => {
    const url = `/ximalayaos-openapi-xm/bff/search/suggest_words?q=${q}`
    return api.get(url)
}

/**
 * 弹屏
 * @returns 
 */
export const getPopInfo = () => {
    const url = `/xmly-iot-market/api/popup_screen/info/v2`
    return api.get(url)
}

/**
 * 获取听单数据
 * @param ids 听单id,多个用“,”拼接
 * @param page 当前页
 * @param limit 每页大小
 * @returns 
 */
export const getListenList = ({ ids, page, limit }: { ids: string, page: number, limit: number }) => {
    const url = `/xmly-iot-api/content/listen/get?page=${page}&limit=${limit}&ids=${ids}`
    return api.get(url)
}

/**
 * 获取内容池数据
 * @param ids 内容池id，多个用”,”分隔
 * @param page 当前页
 * @param limit 每页大小
 * @returns 
 */
export const getContentPoolList = ({ ids, page, limit }: { ids: string, page: number, limit: number }) => {
    const url = `/xmly-iot-api/content/content_pool/get?page=${page}&limit=${limit}&ids=${ids}`
    return api.get(url)
}

/**
 * 号百下单支付接口
 * @param user_id 云享听用户id
 * @param ctei 云享听设备id
 * @param third_user_id 喜马用户id
 * @returns 
 */
// songzuyun todo 移除测试域名
export const getOrderHB = ({ user_id, ctei, third_user_id }: { user_id: string, ctei: string, third_user_id: string }) => {
    const url = `https://m.test.ximalaya.com/ximalayaos-openapi-xm/haobai/order?user_id=${user_id}&ctei=${ctei}&third_user_id=${third_user_id}`
    return api.get(url)
}