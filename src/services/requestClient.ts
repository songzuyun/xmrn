import useRequestStore, { COMMON_PARAM_KEY, USER_PARAM_KEY } from '../store/useRequestStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSignParam } from '../utils/sign';
import { getParamsFromUrl, objectToQueryParams, getUrlPath } from '../utils/index';

// 定义基础类型
interface CommonParam {
  app_key: string;
  app_secret?: string;
  client_os_type?: string;
  device_id: string;
  device_id_type: string;
  version?: string;
}

interface UserParam {
  [key: string]: any;
}

interface RequestConfig {
  url?: string;
  method?: 'GET' | 'POST';
  data?: any;
  params?: Record<string, any>;
  timeout?: number;
  headers?: Record<string, string>;
}

interface ResponseData<T = any> {
  code: number;
  message?: string;
  msg?: string;
  data?: T;
}

const BASE_URL = 'https://api.ximalaya.com';

const defaultConfig: RequestConfig = {
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
};

function requestInterceptor(config: RequestConfig): RequestConfig {
  return config;
}

// 明确响应拦截器返回类型
function responseInterceptor(response: Response): Promise<ResponseData | string | any> {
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
    return data as ResponseData | string;
  });
}

function request<T = any>(config: RequestConfig): Promise<ResponseData<T>> {
  return new Promise(async (resolve, reject) => {
    const mergedConfig: RequestConfig = {
      ...defaultConfig,
      ...config,
      headers: {
        ...defaultConfig.headers,
        ...config.headers,
      },
    };

    const interceptedConfig = requestInterceptor(mergedConfig);

    const {
      url = '',
      method = 'GET',
      data,
      params,
      timeout = 15000,
      headers,
    } = interceptedConfig;

    // 处理请求参数
    const localCommonParam = await AsyncStorage.getItem(COMMON_PARAM_KEY);
    const commonParamObj: CommonParam = localCommonParam ? JSON.parse(localCommonParam) : {
      app_key: '',
      device_id: '',
      device_id_type: ''
    };

    let { app_key, app_secret, device_id, device_id_type } = commonParamObj;

    // 临时放在js代码里，后面统一从原生工程渠道里获取
    app_key = '34aecaefc4664e07b3318b735226edb2';
    app_secret = '490D4060045BE6A9C43C54C5A1EDA193';

    // 普通公共参数
    const commonParam: CommonParam = { app_key, device_id, device_id_type };

    // query参数
    const querryParam = getParamsFromUrl(url);
    let realParam: Record<string, any> = Object.assign({}, commonParam, querryParam);

    // 不传token的url黑名单
    const blackList = [
      '/ximalayaos-openapi-xm/oauth2/refresh_token',
      '/ximalayaos-openapi-xm/bff/oauth2/mobile_user',
      '/ximalayaos-openapi-xm/haobai/login',
      '/ximalayaos-openapi-xm/haobai/order'
    ]
    let flag = true
    for (const [index, item] of blackList.entries()) {
      if (url.indexOf(item) > -1) {
        flag = false
        break;
      }
    }
    // 用户公共参数（已登录）
    const localUserParam = await AsyncStorage.getItem(USER_PARAM_KEY);
    if (localUserParam && flag) {
      const userParamObj: UserParam = JSON.parse(localUserParam);
      realParam = Object.assign({}, commonParam, querryParam, { uid: userParamObj.uid, access_token: userParamObj.access_token });
    }

    // 参数加密签名
    const signParam = getSignParam(realParam, app_secret || '');

    // 拼接完整url
    const queryString = objectToQueryParams(signParam);
    const urlPath = getUrlPath(url);
    let fullUrl = `${urlPath}?${queryString}`;
    if (urlPath.indexOf('http') === -1) {
      fullUrl = `${BASE_URL}${urlPath}?${queryString}`;
    }
    console.log('-----fullUrl', fullUrl);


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
              reject({ code: -1, msg: errorData });
            })
            .catch(error => {
              throw error;
            });
        }

        return responseInterceptor(response);
      })
      .then(responseData => {
        // 明确处理不同类型的响应数据
        if (typeof responseData === 'object' && responseData !== null && 'code' in responseData) {
          // 这是标准的ResponseData类型
          const typedData = responseData as ResponseData<T>;

          if (typedData.code !== 0) {
            if (typedData.code === 501) {
              reject({ code: -1, msg: typedData.msg || typedData.message });
              return;
            }
          }
          resolve(typedData);
        } else if (typeof responseData === 'string') {
          // 处理文本响应
          resolve({ code: 0, message: 'success', data: responseData as unknown as T });
        } else {
          // 处理其他未知类型
          resolve({ code: 0, message: 'success', data: responseData as unknown as T });
        }
      })
      .catch(error => {
        clearTimeout(timeoutId);

        if (error.name === 'AbortError') {
          return reject({ code: -1, message: '请求超时，请稍后重试' });
        }
        if ((error as any).type) {
          return reject(error);
        }
        reject({ code: -1, message: '未知错误，请稍后重试' });
      });
  });
}

const api = {
  get: <T = any>(url: string, config?: Omit<RequestConfig, 'url' | 'method' | 'data'>) => {
    return request<T>({ ...config, url, method: 'GET' });
  },
  post: <T = any>(url: string, data?: any, config?: Omit<RequestConfig, 'url' | 'method' | 'data'>) => {
    return request<T>({ ...config, url, method: 'POST', data });
  },
};

export default api;
