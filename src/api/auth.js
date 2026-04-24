import apiClient from './client';

export const login = (email, password) =>
  apiClient.post('/auth/login', { email, password });

export const register = (userData) =>
  apiClient.post('/auth/register', userData);

export const getMe = () =>
  apiClient.get('/auth/me');