import apiClient from './client';

export const createCheckout = (items, notes) =>
  apiClient.post('/checkout', { items, notes });