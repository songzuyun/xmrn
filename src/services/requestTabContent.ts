import request from './request'
import { API_OPEN_API } from '../constants/apiConfig'

const requestTabContent = ({ tabId }: { tabId: number }) => {
  return request({
    ...API_OPEN_API,
    url: `/iot/openapi-smart-device-api/customized/api/v2/new-home-page/simple/tab-detail?tab_id=${tabId}`,
  })
}

export default requestTabContent
