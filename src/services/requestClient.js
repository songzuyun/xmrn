import useRequestStore, { COMMON_PARAM_KEY, USER_PARAM_KEY } from '../store/useRequestStore'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getSignParam } from '../utils/sign'
import { getParamsFromUrl, objectToQueryParams, getUrlPath } from '../utils/index'

const BASE_URL = 'https://api.ximalaya.com';

const defaultConfig = {
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
};

function requestInterceptor(config) {
    return config;
}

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

function request(config) {
    return new Promise(async (resolve, reject) => {
        const mergedConfig = {
            ...defaultConfig,
            ...config,
            headers: {
                ...defaultConfig.headers,
                ...config.headers,
            },
        };

        const interceptedConfig = requestInterceptor(mergedConfig);

        const {
            url,
            method,
            data,
            params,
            timeout,
            headers,
        } = interceptedConfig;

        // 处理请求参数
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
                if (!response.ok) {
                    return response.text()
                        .then(errorData => {
                            reject({ code: -1, msg: errorData || `HTTP Error: ${response.status}` })
                        })
                        .catch(error => {
                            throw error;
                        });
                }

                return responseInterceptor(response);
            })
            .then(responseData => {
                if (responseData.code !== 0) {
                    // songzuyun todo 鉴权失败处理
                    if (responseData.code === 501) {
                        reject({ code: -1, msg: responseData.msg || responseData.message });
                    }

                }
                resolve(responseData);
            })
            .catch(error => {
                clearTimeout(timeoutId);

                if (error.name === 'AbortError') {
                    return reject({ code: -1, message: '请求超时，请稍后重试' });
                }
                if (typeof navigator !== 'undefined' && !navigator.onLine) {
                    return reject({ code: -1, message: '网络连接失败，请检查网络' });

                }
                if (error.type) {
                    return reject(error);
                }
                reject({ code: -1, message: '未知错误，请稍后重试' });
            });
    });
}

const api = {
    get: (url, config) => {
        return request({ ...config, url, method: 'GET' });
    },
    post: (url, data, config) => {
        return request({ ...config, url, method: 'POST', data });
    },
};

export default api;
