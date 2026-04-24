import apiClient from './client';

export const getMyPermits = () => apiClient.get('/fishing-permits');
export const requestPermit = (data) =>
  apiClient.post('/fishing-permits', data);