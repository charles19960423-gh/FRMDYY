import request from '@/api/index'

export const getLogList = (params) => {
  return request.get('/sys/log', { params })
}

export const exportLogs = () => {
  return request.get('/export/logs', { responseType: 'blob' })
}
