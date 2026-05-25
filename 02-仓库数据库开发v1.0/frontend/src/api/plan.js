import request from '@/api/index'

export const getPlans = (params) => {
  return request.get('/plan', { params: { ...params, _t: Date.now() } })
}

export const getPublicPlans = () => {
  return request.get('/plan/public/list')
}

export const getPlanById = (id) => {
  return request.get(`/plan/${id}`)
}

export const getPublicPlanById = (id) => {
  return request.get(`/plan/public/${id}`)
}

export const createPlan = (data) => {
  return request.post('/plan', data)
}

export const updatePlan = (id, data) => {
  return request.put(`/plan/${id}`, data)
}

export const deletePlan = (id) => {
  return request.delete(`/plan/${id}`)
}

export const togglePlanTop = (id) => {
  return request.put(`/plan/${id}/top`)
}