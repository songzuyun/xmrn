import useRequestStore, { COMMON_PARAM_KEY, USER_PARAM_KEY } from '../store/useRequestStore'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getSignParam } from '../utils/sign'
import { getParamsFromUrl, objectToQueryParams, getUrlPath } from '../utils/index'



// 定义请求方法常量
const HttpMethod = {
    GET: 'GET',
    POST: 'POST',
    PUT: 'PUT',
    DELETE: 'DELETE',
    PATCH: 'PATCH'
};

// 错误类型枚举
export const ErrorType = {
    NETWORK_ERROR: 'NETWORK_ERROR',
    TIMEOUT_ERROR: 'TIMEOUT_ERROR',
    SERVER_ERROR: 'SERVER_ERROR',
    CLIENT_ERROR: 'CLIENT_ERROR',
    BUSINESS_ERROR: 'BUSINESS_ERROR',
    UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};



// 创建错误对象
function createError(message, type, status, code, response) {
    const error = new Error(message);
    error.type = type;
    error.status = status;
    error.code = code;
    error.response = response;
    return error;
}

// 默认配置
const defaultConfig = {
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
};

// 基础URL
const BASE_URL = 'https://api.ximalaya.com';


// 请求拦截器
function requestInterceptor(config) {
    return config;
}

// 响应拦截器
function responseInterceptor(response) {
    return new Promise((resolve, reject) => {
        const contentType = response.headers.get('content-type');

        try {
            if (contentType && contentType.includes('application/json')) {
                response.json().then(data => resolve(data)).catch(reject);
            } else if (contentType && contentType.includes('text/')) {
                response.text().then(data => resolve(data)).catch(reject);
            } else {
                response.blob().then(data => resolve(data)).catch(reject);
            }
        } catch (error) {
            reject(error);
        }
    }).then(data => {
        // 标准化响应格式
        if (typeof data === 'object' && data !== null && !('code' in data)) {
            return { code: 0, message: 'success', data };
        }
        return data;
    });
}

// 基础请求函数 - 返回Promise
function request(config) {
    return new Promise(async (resolve, reject) => {
        // 合并配置
        const mergedConfig = {
            ...defaultConfig,
            ...config,
            headers: {
                ...defaultConfig.headers,
                ...config.headers,
            },
        };

        // 请求拦截
        const interceptedConfig = requestInterceptor(mergedConfig);

        const {
            url,
            method,
            data,
            params,
            timeout,
            headers,
        } = interceptedConfig;

        // 处理请求参数 & URL
        const localCommonParam = await AsyncStorage.getItem(COMMON_PARAM_KEY)
        const commonParamObj = JSON.parse(localCommonParam)
        let { app_key, app_secret, client_os_type, device_id, device_id_type, version } = commonParamObj
        // 临时放在js代码里，后面统一从原生工程渠道里获取
        // songzuyun todo
        app_key = '34aecaefc4664e07b3318b735226edb2'
        app_secret = '490D4060045BE6A9C43C54C5A1EDA193'
        // 普通公共参数
        const commonParam = { app_key, device_id, device_id_type }
        // query参数
        const querryParam = getParamsFromUrl(url)
        let realParam = Object.assign(commonParam, querryParam)
        // 用户公共参数（已登录）
        const localUserParam = await AsyncStorage.getItem(USER_PARAM_KEY)
        if (localUserParam) {
            const userParamObj = JSON.parse(localUserParam)
            realParam = Object.assign(commonParam, querryParam, userParamObj)
        }
        // 参数加密签名
        const signParam = getSignParam(realParam, app_secret)
        // 拼接完整url
        const queryString = objectToQueryParams(signParam)
        const urlPath = getUrlPath(url)
        const fullUrl = `${BASE_URL}${urlPath}?${queryString}`

        // 超时处理
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        // 执行请求
        fetch(fullUrl, {
            method,
            headers,
            body: data ? (headers?.['Content-Type'] === 'multipart/form-data'
                ? data
                : JSON.stringify(data)) : undefined,
            signal: controller.signal,
        })
            .then(response => {
                clearTimeout(timeoutId);
                // 处理HTTP错误状态码
                if (!response.ok) {
                    return response.text()
                        .then(errorData => {
                            const errorMessage = errorData || `HTTP Error: ${response.status}`;
                            throw createError(errorMessage, ErrorType.CLIENT_ERROR, response.status, undefined, response);
                        })
                        .catch(error => {
                            throw error;
                        });
                }

                // 处理响应
                return responseInterceptor(response);
            })
            .then(responseData => {
                // 处理业务逻辑错误
                if (responseData.code !== 0) {
                    // 鉴权失败处理
                    // songzuyun todo
                    if (responseData.code === 501) {
                        const authError = createError(
                            responseData.msg || responseData.message,
                            ErrorType.BUSINESS_ERROR,
                            undefined,
                            responseData.code
                        );
                        reject(authError);
                    }

                }
                resolve(responseData);
            })
            .catch(error => {
                clearTimeout(timeoutId);

                // 处理超时错误
                if (error.name === 'AbortError') {
                    const timeoutError = createError('请求超时，请稍后重试', ErrorType.TIMEOUT_ERROR);
                    return reject(timeoutError);
                }

                // 处理网络错误
                if (typeof navigator !== 'undefined' && !navigator.onLine) {
                    const networkError = createError('网络连接失败，请检查网络', ErrorType.NETWORK_ERROR);
                    return reject(networkError);
                }

                // 处理已包装的错误
                if (error.type) {
                    return reject(error);
                }

                // 未知错误
                const unknownError = createError('未知错误，请稍后重试', ErrorType.UNKNOWN_ERROR);
                reject(unknownError);
            });
    });
}

// 封装HTTP方法
const api = {
    get: (url, config) => {
        return request({ ...config, url, method: HttpMethod.GET });
    },

    post: (url, data, config) => {
        return request({ ...config, url, method: HttpMethod.POST, data });
    },

    put: (url, data, config) => {
        return request({ ...config, url, method: HttpMethod.PUT, data });
    },

    delete: (url, config) => {
        return request({ ...config, url, method: HttpMethod.DELETE });
    },

    patch: (url, data, config) => {
        return request({ ...config, url, method: HttpMethod.PATCH, data });
    },

    upload: (url, file, fileName, config) => {
        const formData = new FormData();
        formData.append('file', file, fileName || file.name);

        return request({
            ...config,
            url,
            method: HttpMethod.POST,
            data: formData,
            headers: {
                ...config?.headers,
                'Content-Type': 'multipart/form-data',
            }
        });
    }
};

export default api;
