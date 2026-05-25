import request from '@/api/index'

export const getSpaceList = (params) => {
  return request.get('/space', { params })
}

export const getPublicSpaceList = () => {
  return request.get('/space/public/list')
}

export const getSpaceById = (id) => {
  return request.get(`/space/${id}`)
}

export const getPublicSpaceById = (id) => {
  return request.get(`/space/public/${id}`)
}

export const createSpace = (data) => {
  return request.post('/space', data)
}

export const updateSpace = (id, data) => {
  return request.put(`/space/${id}`, data)
}

export const deleteSpace = (id) => {
  return request.delete(`/space/${id}`)
}

export const batchDeleteSpace = (ids) => {
  return request.delete('/space/batch-delete', { data: { ids } })
}

export const getSpaceItems = (id) => {
  return request.get(`/space/${id}/items`)
}