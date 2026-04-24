import apiClient from './client';

export const getContests = () => apiClient.get('/contests');
export const getContest = (id) => apiClient.get(`/contests/${id}`);
export const registerForContest = (data) =>
  apiClient.post('/contest-entries', data);