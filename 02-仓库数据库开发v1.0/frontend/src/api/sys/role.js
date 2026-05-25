import request from '@/api/index'

export const getRoleList = () => {
  return request.get('/sys/role')
}

export const getPermissions = () => {
  return request.get('/sys/role/permissions')
}

export const getRoleById = (id) => {
  return request.get(`/sys/role/${id}`)
}

export const createRole = (data) => {
  return request.post('/sys/role', data)
}

export const updateRole = (id, data) => {
  return request.put(`/sys/role/${id}`, data)
}

export const deleteRole = (id) => {
  return request.delete(`/sys/role/${id}`)
}