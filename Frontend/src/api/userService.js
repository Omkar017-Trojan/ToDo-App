import api from './axios';

export const getProfile = async () => {
  const response = await api.get('/users/me');
  return response.data;
};

export const updateProfile = async (userData) => {
  const response = await api.patch('/users/me', userData);
  return response.data;
};

export const changePassword = async (passwordData) => {
  const response = await api.patch('/users/me/password', passwordData);
  return response.data;
};

export const updateTheme = async (theme) => {
  const response = await api.patch('/users/me/theme', { theme });
  return response.data;
};