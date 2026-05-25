import request from '@/api/index'

export const getLoginLogList = (params) => {
  return request({
    url: '/sys/login-log',
    method: 'get',
    params
  })
}