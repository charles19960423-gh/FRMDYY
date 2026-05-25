import request from '@/api/index';

export const getTasksByMonth = (params) => {
  return request.get('/calendar', { params });
};

export const getTaskById = (id) => {
  return request.get(`/calendar/${id}`);
};

export const createTask = (data) => {
  return request.post('/calendar', data);
};

export const updateTask = (id, data) => {
  return request.put(`/calendar/${id}`, data);
};

export const deleteTask = (id) => {
  return request.delete(`/calendar/${id}`);
};

export const toggleComplete = (id) => {
  return request.put(`/calendar/${id}/complete`);
};

export const clearAllYearTasks = (year) => {
  return request.delete('/calendar/clear-all', { params: { year } });
};