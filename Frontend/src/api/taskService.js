import api from './axios';

export const getTasks = async (params) => {
  const response = await api.get('/tasks', { params });
  return response.data;
};

export const getTask = async (id) => {
  const response = await api.get(`/tasks/${id}`);
  return response.data;
};

export const createTask = async (taskData) => {
  const response = await api.post('/tasks', taskData);
  return response.data;
};

export const updateTask = async (id, taskData) => {
  const response = await api.patch(`/tasks/${id}`, taskData);
  return response.data;
};

export const toggleTaskComplete = async (id) => {
  const response = await api.patch(`/tasks/${id}/complete`);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

export const getTaskSummary = async () => {
  const response = await api.get('/tasks/summary');
  return response.data;
};

export const getTags = async () => {
  const response = await api.get('/tasks/tags');
  return response.data;
};