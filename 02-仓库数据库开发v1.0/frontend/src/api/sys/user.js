import request from '@/api/index'

export const getUserList = (params) => {
  return request.get('/sys/user', { params })
}

export const getUserById = (id) => {
  return request.get(`/sys/user/${id}`)
}

export const createUser = (data) => {
  return request.post('/sys/user', data)
}

export const updateUser = (id, data) => {
  return request.put(`/sys/user/${id}`, data)
}

export const deleteUser = (id) => {
  return request.delete(`/sys/user/${id}`)
}

export const disableUser = (id, data) => {
  return request.put(`/sys/user/${id}/disable`, data)
}

export const resetPassword = (id, data) => {
  return request.put(`/sys/user/${id}/reset-pwd`, data)
}

export const changePassword = (data) => {
  return request.put('/sys/user/change-pwd', data)
}