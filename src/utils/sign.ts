import CryptoJS from "crypto-js";
import pkgJson from "../../package.json";

/**
 * 请求参数签名
 */
export class ApiSignature {
  /**
   * 生成签名
   * @param {Object} params - 请求参数对象
   * @param {string} secretKey - 密钥
   * @returns {string} 签名结果
   */
  static generateSignature(params: any, secretKey: string) {
    const sortedParams = Object.keys(params)
      .sort()
      .map((key) => `${key}=${params[key]}`)
      .join("&");

    const signature = CryptoJS.enc.Base64.stringify(
      CryptoJS.enc.Utf8.parse(sortedParams)
    );
    return CryptoJS.MD5(CryptoJS.HmacSHA1(signature, secretKey)).toString();
  }

  /**
   * 将签名添加到参数对象中
   * @param {Object} params - 请求参数对象
   * @param {string} secretKey - 密钥
   * @param {string} signField - 签名字段名称 (默认为 'sign')
   * @returns {Object} 添加签名后的参数对象
   */
  static addSignToParams(params: any, secretKey: string, signField = "sig") {
    const signedParams = { ...params };
    const signature = this.generateSignature(params, secretKey);
    signedParams[signField] = signature;

    return signedParams;
  }
}

/**
 * 生成随机字符串，默认32位
 * @param {Number} n 需要生成字符串的位数
 */
export const generateRandom = (n = 32) => {
  const chars = "0123456789abcdefghijklmnopqrstuvwxyz";
  let res = "";
  for (let i = 0; i < n; i += 1) {
    const id = Math.ceil(Math.random() * 35);
    res += chars[id];
  }
  return res;
};

export const getSignParam = (params: any, secretKey: string) => {
  const timestamp = Date.now();
  const nonce = generateRandom(32);
  const result = ApiSignature.addSignToParams(
    {
      ...params,
      timestamp,
      nonce,
      client_os_type: "2", //1-iOS；2-Android；3-Web(API接入)
      version: pkgJson.version,
    },
    secretKey
  );
  return result;
};
