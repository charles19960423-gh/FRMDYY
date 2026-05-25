import request from '@/api/index';

export const getActivities = (params) => {
  return request.get('/exchange', { params });
};

export const getPublicActivities = () => {
  return request.get('/exchange/public/list');
};

export const getActivityById = (id) => {
  return request.get(`/exchange/${id}`);
};

export const getPublicActivityById = (id) => {
  return request.get(`/exchange/public/${id}`);
};

export const createActivity = (data) => {
  return request.post('/exchange', data);
};

export const updateActivity = (id, data) => {
  return request.put(`/exchange/${id}`, data);
};

export const deleteActivity = (id) => {
  return request.delete(`/exchange/${id}`);
};

export const publishActivity = (id) => {
  return request.put(`/exchange/${id}/publish`);
};

export const unpublishActivity = (id) => {
  return request.put(`/exchange/${id}/unpublish`);
};

export const getExchangeItems = (activityId) => {
  return request.get(`/exchange-item/${activityId}`);
};

export const createExchangeItem = (data) => {
  return request.post('/exchange-item', data);
};

export const updateExchangeItem = (id, data) => {
  return request.put(`/exchange-item/${id}`, data);
};

export const deleteExchangeItem = (id) => {
  return request.delete(`/exchange-item/${id}`);
};

export const getInventoryList = (params) => {
  return request.get('/exchange/inventory', { params });
};

export const assignToActivity = (activityId, data) => {
  return request.post(`/exchange/${activityId}/add-items`, data);
};

export const unassignFromActivity = (inventoryId) => {
  return request.put(`/exchange/inventory/${inventoryId}`, { activityId: null, status: 'pending' });
};

export const removeFromInventory = (id) => {
  return request.delete(`/exchange/inventory/${id}`);
};
